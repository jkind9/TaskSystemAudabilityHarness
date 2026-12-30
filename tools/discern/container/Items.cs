// Remove-Item, Move-Item and Rename-Item of Windows PowerShell 5.1, for a session in an app container.
//
// The Windows commands ask whether the item holds the current folder. To answer, they read the attributes of every
// folder above it from C:\ down, which a container may not do for C:\. They skip that question for a path that names
// its provider. So these three classes derive from the Windows ones, put the provider in front of each path and answer
// the question from the names alone. Everything else is the Windows command: preferences, prompts, errors, exit codes.
// container.cjs compiles this file. Only the program goes into a session's tools.
extern alias Windows;
using System;
using System.Collections.Generic;
using System.IO;
using System.Management.Automation;
using Real = Windows::Microsoft.PowerShell.Commands;

namespace Microsoft.PowerShell.Commands
{
    internal static class Paths
    {
        private const string Provider = "Microsoft.PowerShell.Core\\FileSystem::";

        /// <summary>Each path with its provider in front. A path that holds the current folder is left out, with the error Windows gives.</summary>
        internal static string[] Rewrite(PSCmdlet command, string[] given, bool literal, string inUse)
        {
            List<string> kept = new List<string>();
            foreach (string path in given ?? new string[0])
            {
                string full = Full(command, path, literal);
                if (full == null) { kept.Add(path); continue; }
                bool wild = !literal && WildcardPattern.ContainsWildcardCharacters(full);
                List<string> found = wild ? Matches(command, full) : new List<string> { literal ? full : WildcardPattern.Unescape(full) };
                List<string> held = found.FindAll(item => Holds(command, item));
                if (held.Count == 0) { kept.Add(Provider + full); continue; }
                foreach (string item in found)
                {
                    if (!held.Contains(item)) kept.Add(Provider + (literal ? item : WildcardPattern.Escape(item)));
                    else Report(command, string.Format(inUse, item));
                }
            }
            return kept.ToArray();
        }

        internal static void Report(PSCmdlet command, string message)
        {
            command.WriteError(new ErrorRecord(new PSInvalidOperationException(message), "InvalidOperation", ErrorCategory.InvalidOperation, null));
        }

        /// <summary>The full path of an item on a drive. Null when Windows does not ask the question, or should report the path itself.</summary>
        private static string Full(PSCmdlet command, string path, bool literal)
        {
            if (string.IsNullOrEmpty(path) || path.Contains("::") || path.StartsWith("\\\\") || path.StartsWith("//")) return null;
            try
            {
                ProviderInfo provider;
                PSDriveInfo drive;
                string full = command.SessionState.Path.GetUnresolvedProviderPathFromPSPath(path, out provider, out drive);
                if (provider.Name != "FileSystem" || drive == null) return null;
                string here = command.SessionState.Path.CurrentFileSystemLocation.ProviderPath, safe = WildcardPattern.Escape(here);
                // The name of the current folder is never a pattern, even if it looks like one.
                if (literal || safe == here || Path.IsPathRooted(path) || !full.StartsWith(here, StringComparison.OrdinalIgnoreCase)) return full;
                return safe + full.Substring(here.Length);
            }
            catch (RuntimeException) { return null; }
        }

        private static List<string> Matches(PSCmdlet command, string pattern)
        {
            try
            {
                ProviderInfo provider;
                return new List<string>(command.SessionState.Path.GetResolvedProviderPathFromPSPath(Provider + pattern, out provider));
            }
            catch (RuntimeException) { return new List<string>(); }
        }

        private static bool Holds(PSCmdlet command, string item)
        {
            PathInfo current = command.SessionState.Path.CurrentLocation;
            if (current.Provider.Name != "FileSystem") return false;
            string here = current.ProviderPath.TrimEnd('\\') + "\\";
            return here.StartsWith(item.TrimEnd('\\') + "\\", StringComparison.OrdinalIgnoreCase);
        }
    }

    [Cmdlet(VerbsCommon.Remove, "Item", SupportsShouldProcess = true, DefaultParameterSetName = "Path", SupportsTransactions = true, HelpUri = "https://go.microsoft.com/fwlink/?LinkID=113373")]
    public class RemoveItemCommand : Real.RemoveItemCommand
    {
        protected override void ProcessRecord()
        {
            string[] given = LiteralPath ?? Path;
            bool literal = ParameterSetName == "LiteralPath";
            string[] kept = Paths.Rewrite(this, given, literal, "Cannot remove the item at '{0}' because it is in use.");
            if (kept.Length == 0) return;
            if (literal) LiteralPath = kept; else Path = kept;
            base.ProcessRecord();
        }
    }

    [Cmdlet(VerbsCommon.Move, "Item", SupportsShouldProcess = true, DefaultParameterSetName = "Path", SupportsTransactions = true, HelpUri = "https://go.microsoft.com/fwlink/?LinkID=113350")]
    public class MoveItemCommand : Real.MoveItemCommand
    {
        protected override void ProcessRecord()
        {
            string[] given = LiteralPath ?? Path;
            bool literal = ParameterSetName == "LiteralPath";
            string[] kept = Paths.Rewrite(this, given, literal, "Cannot move item because the item at '{0}' is in use.");
            if (kept.Length == 0) return;
            if (literal) LiteralPath = kept; else Path = kept;
            base.ProcessRecord();
        }
    }

    [Cmdlet(VerbsCommon.Rename, "Item", SupportsShouldProcess = true, SupportsTransactions = true, DefaultParameterSetName = "ByPath", HelpUri = "https://go.microsoft.com/fwlink/?LinkID=113382")]
    public class RenameItemCommand : Real.RenameItemCommand
    {
        protected override void ProcessRecord()
        {
            bool literal = ParameterSetName == "ByLiteralPath";
            string given = literal ? LiteralPath : Path;
            // Windows repeats the path as it was typed in both of these errors.
            if (!string.IsNullOrEmpty(given) && !InvokeProvider.Item.Exists(given, Force, literal))
            {
                Paths.Report(this, "Cannot rename because item at '" + given + "' does not exist.");
                return;
            }
            string[] kept = Paths.Rewrite(this, new[] { given }, literal, "Cannot rename the item at '" + given.Replace("{", "{{").Replace("}", "}}") + "' because it is in use.");
            if (kept.Length == 0) return;
            if (literal) LiteralPath = kept[0]; else Path = kept[0];
            base.ProcessRecord();
        }
    }
}
