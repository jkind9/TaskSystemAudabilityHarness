using System;
using System.ComponentModel;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Security.Principal;
using System.Text;

internal static class IsolatedProcess
{
    private const uint ExtendedStartup = 0x00080000;
    private const uint NoWindow = 0x08000000;
    private const uint Suspended = 4;
    private const uint CloseKillsJob = 0x2000;
    private const uint WaitTimeout = 258;

    [StructLayout(LayoutKind.Sequential)]
    private struct Startup
    {
        public int Size;
        public IntPtr Reserved, Desktop, Title;
        public int X, Y, Width, Height, Columns, Rows, Fill, Flags;
        public short Show, ReservedSize;
        public IntPtr ReservedData, Input, Output, Error, Attributes;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ProcessInfo
    {
        public IntPtr Process, Thread;
        public int ProcessId, ThreadId;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct Capabilities
    {
        public IntPtr Container, Entries;
        public int Count, Reserved;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct SidAttribute
    {
        public IntPtr Sid;
        public uint Attributes;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct JobLimits
    {
        public long ProcessTime, JobTime;
        public uint Flags;
        public UIntPtr WorkingSetMin, WorkingSetMax;
        public uint ActiveProcesses;
        public UIntPtr Affinity;
        public uint Priority, Scheduling;
        public ulong ReadOps, WriteOps, OtherOps, ReadBytes, WriteBytes, OtherBytes;
        public UIntPtr ProcessMemory, JobMemory, PeakProcessMemory, PeakJobMemory;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct UserObjectFlags
    {
        public int Inherit, Reserved, Flags;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct SecurityAttributes
    {
        public int Size;
        public IntPtr Descriptor;
        public int Inherit;
    }

    [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool GetFileSecurity(string name, int information, byte[] descriptor, int length, out int needed);
    [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool SetFileSecurity(string name, int information, byte[] descriptor);

    // Adds or removes one non-inheritable entry on a single folder: traverse and read attributes, or with
    // "list" the standard folder read (list, attributes, extended attributes, permissions, traverse).
    // SetFileSecurity writes only that folder's list; icacls would also rewrite every child's inherited entries.
    private static int Traverse(bool add, string sid, string folder, bool list = false)
    {
        const int Dacl = 4;
        int needed;
        GetFileSecurity(folder, Dacl, null, 0, out needed);
        byte[] data = new byte[needed];
        Check(GetFileSecurity(folder, Dacl, data, needed, out needed));
        System.Security.AccessControl.RawSecurityDescriptor descriptor = new System.Security.AccessControl.RawSecurityDescriptor(data, 0);
        System.Security.AccessControl.RawAcl acl = descriptor.DiscretionaryAcl;
        SecurityIdentifier container = new SecurityIdentifier(sid);
        for (int i = acl.Count - 1; i >= 0; i--)
        {
            System.Security.AccessControl.CommonAce ace = acl[i] as System.Security.AccessControl.CommonAce;
            if (ace != null && !ace.IsInherited && ace.SecurityIdentifier == container) acl.RemoveAce(i);
        }
        if (add)
        {
            int position = 0;
            while (position < acl.Count && (acl[position].AceFlags & System.Security.AccessControl.AceFlags.Inherited) == 0) position++;
            acl.InsertAce(position, new System.Security.AccessControl.CommonAce(System.Security.AccessControl.AceFlags.None,
                System.Security.AccessControl.AceQualifier.AccessAllowed, list ? 0x1200A9 : 0x20 | 0x80, container, false, null));
        }
        // Without this request bit the write clears the folder's auto-inherited flag. It does not touch children.
        if ((descriptor.ControlFlags & System.Security.AccessControl.ControlFlags.DiscretionaryAclAutoInherited) != 0)
            descriptor.SetFlags(descriptor.ControlFlags | System.Security.AccessControl.ControlFlags.DiscretionaryAclAutoInheritRequired);
        byte[] result = new byte[descriptor.BinaryLength];
        descriptor.GetBinaryForm(result, 0);
        Check(SetFileSecurity(folder, Dacl, result));
        return 0;
    }

    [DllImport("userenv.dll", CharSet = CharSet.Unicode)]
    private static extern int CreateAppContainerProfile(string name, string title, string description, IntPtr capabilities, uint count, out IntPtr sid);
    [DllImport("userenv.dll", CharSet = CharSet.Unicode)]
    private static extern int DeriveAppContainerSidFromAppContainerName(string name, out IntPtr sid);
    [DllImport("userenv.dll", CharSet = CharSet.Unicode)]
    private static extern int DeleteAppContainerProfile(string name);
    [DllImport("advapi32.dll")]
    private static extern IntPtr FreeSid(IntPtr sid);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool InitializeProcThreadAttributeList(IntPtr list, int count, int flags, ref IntPtr size);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool UpdateProcThreadAttribute(IntPtr list, uint flags, IntPtr key, IntPtr value, IntPtr size, IntPtr previous, IntPtr returnSize);
    [DllImport("kernel32.dll")]
    private static extern void DeleteProcThreadAttributeList(IntPtr list);
    [DllImport("kernel32.dll")]
    private static extern IntPtr GetStdHandle(int which);
    [DllImport("kernel32.dll")]
    private static extern IntPtr GetCurrentProcess();
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool DuplicateHandle(IntPtr source, IntPtr handle, IntPtr target, out IntPtr copy, uint access, bool inherit, uint options);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CreateProcess(string application, StringBuilder command, IntPtr processAttr, IntPtr threadAttr,
        bool inherit, uint flags, IntPtr environment, string cwd, ref Startup startup, out ProcessInfo process);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr CreateJobObject(IntPtr attributes, string name);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetInformationJobObject(IntPtr job, int kind, ref JobLimits info, int length);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern uint ResumeThread(IntPtr thread);
    [DllImport("kernel32.dll")]
    private static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
    [DllImport("kernel32.dll")]
    private static extern bool GetExitCodeProcess(IntPtr process, out int code);
    [DllImport("kernel32.dll")]
    private static extern bool TerminateProcess(IntPtr process, int code);
    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr handle);
    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateWindowStation(string name, uint flags, uint access, ref SecurityAttributes security);
    [DllImport("user32.dll")]
    private static extern IntPtr GetProcessWindowStation();
    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool SetProcessWindowStation(IntPtr station);
    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool GetUserObjectInformationW(IntPtr handle, int index, out UserObjectFlags info, int length, out int needed);
    [DllImport("user32.dll", EntryPoint = "GetUserObjectInformationW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool ReadUserObjectName(IntPtr handle, int index, StringBuilder name, int length, out int needed);
    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateDesktop(string name, IntPtr device, IntPtr devMode, uint flags, uint access, ref SecurityAttributes security);
    [DllImport("user32.dll")]
    private static extern bool CloseDesktop(IntPtr desktop);
    [DllImport("user32.dll")]
    private static extern bool CloseWindowStation(IntPtr station);
    [DllImport("advapi32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool ConvertStringSecurityDescriptorToSecurityDescriptor(string sddl, uint revision, out IntPtr descriptor, IntPtr size);
    [DllImport("kernel32.dll")]
    private static extern IntPtr LocalFree(IntPtr pointer);

    private static IntPtr Sid(string name)
    {
        IntPtr sid;
        Marshal.ThrowExceptionForHR(DeriveAppContainerSidFromAppContainerName(name, out sid));
        return sid;
    }

    private static void Check(bool ok)
    {
        if (!ok) throw new Win32Exception(Marshal.GetLastWin32Error());
    }

    private static IntPtr StandardHandle(int which)
    {
        IntPtr process = GetCurrentProcess(), copy;
        Check(DuplicateHandle(process, GetStdHandle(which), process, out copy, 0, true, 2));
        return copy;
    }

    private static string Quote(string arg)
    {
        return "\"" + System.Text.RegularExpressions.Regex.Replace(arg, @"(\\*)(""|$)", "$1$1$2").Replace("\"", "\\\"") + "\"";
    }

    private static void AddPowerShellTools(string launcher, string[] args)
    {
        string script = launcher + ".ps1";
        if (!File.Exists(script)) return;
        for (int i = 0; i + 1 < args.Length; i++)
        {
            string flag = args[i].ToLowerInvariant();
            if (flag != "-command" && flag != "-encodedcommand") continue;
            string command = flag == "-encodedcommand" ? Encoding.Unicode.GetString(Convert.FromBase64String(args[i + 1])) : args[i + 1];
            string prefix = File.ReadAllText(script) + "\r\n";
            args[i] = "-EncodedCommand";
            args[i + 1] = Convert.ToBase64String(Encoding.Unicode.GetBytes(prefix + command));
            return;
        }
    }

    private static bool IsVisible(IntPtr station)
    {
        UserObjectFlags data;
        int needed;
        Check(GetUserObjectInformationW(station, 1, out data, Marshal.SizeOf(typeof(UserObjectFlags)), out needed));
        return (data.Flags & 1) != 0;
    }

    private static int Headless(string[] args)
    {
        IntPtr original = GetProcessWindowStation();
        IntPtr station = IntPtr.Zero;
        IntPtr desktop = IntPtr.Zero;
        IntPtr descriptor;
        string user = WindowsIdentity.GetCurrent().User.Value;
        string acl = "D:(A;;GA;;;SY)(A;;GA;;;" + user + ")(A;;GA;;;AC)S:(ML;;NW;;;LW)";
        Check(ConvertStringSecurityDescriptorToSecurityDescriptor(acl, 1, out descriptor, IntPtr.Zero));
        SecurityAttributes attributes = new SecurityAttributes { Size = Marshal.SizeOf(typeof(SecurityAttributes)), Descriptor = descriptor };
        try
        {
            station = CreateWindowStation(null, 0, 0x37f, ref attributes);
            Check(station != IntPtr.Zero);
            if (IsVisible(station)) throw new InvalidOperationException("The study needs a non-interactive window station.");
            Check(SetProcessWindowStation(station));
            StringBuilder name = new StringBuilder(256);
            int needed;
            Check(ReadUserObjectName(station, 2, name, name.Capacity * sizeof(char), out needed));
            string label = "Study6-" + Guid.NewGuid().ToString("N");
            desktop = CreateDesktop(label, IntPtr.Zero, IntPtr.Zero, 0, 0x1ff, ref attributes);
            Check(desktop != IntPtr.Zero);
            Environment.SetEnvironmentVariable("STUDY6_HEADLESS", "1");
            return Launch(args, name.ToString() + "\\" + label);
        }
        finally
        {
            if (desktop != IntPtr.Zero) CloseDesktop(desktop);
            if (station != IntPtr.Zero)
            {
                SetProcessWindowStation(original);
                CloseWindowStation(station);
            }
            LocalFree(descriptor);
        }
    }

    private static int Launch(string[] args, string desktop = null)
    {
        IntPtr container = IntPtr.Zero, entries = IntPtr.Zero, security = IntPtr.Zero, handles = IntPtr.Zero, job = IntPtr.Zero;
        Startup startup = new Startup();
        ProcessInfo child = new ProcessInfo();
        bool initialized = false;
        try
        {
            bool sandboxed = args[0] == "run";
            if (sandboxed) container = Sid(args[1]);
            bool network = args[2] == "internet";
            if (network)
            {
                SecurityIdentifier capability = new SecurityIdentifier("S-1-15-3-1");
                byte[] data = new byte[capability.BinaryLength];
                capability.GetBinaryForm(data, 0);
                int header = Marshal.SizeOf(typeof(SidAttribute));
                entries = Marshal.AllocHGlobal(header + data.Length);
                IntPtr value = IntPtr.Add(entries, header);
                Marshal.Copy(data, 0, value, data.Length);
                Marshal.StructureToPtr(new SidAttribute { Sid = value, Attributes = 4 }, entries, false);
            }
            security = Marshal.AllocHGlobal(Marshal.SizeOf(typeof(Capabilities)));
            Marshal.StructureToPtr(new Capabilities { Container = container, Entries = entries, Count = network ? 1 : 0 }, security, false);
            IntPtr size = IntPtr.Zero;
            int count = sandboxed ? 2 : 1;
            InitializeProcThreadAttributeList(IntPtr.Zero, count, 0, ref size);
            startup.Attributes = Marshal.AllocHGlobal(size);
            Check(InitializeProcThreadAttributeList(startup.Attributes, count, 0, ref size));
            initialized = true;
            startup.Size = Marshal.SizeOf(typeof(Startup));
            startup.Flags = 0x100;
            if (desktop != null) startup.Desktop = Marshal.StringToHGlobalUni(desktop);
            startup.Input = StandardHandle(-10);
            startup.Output = StandardHandle(-11);
            startup.Error = StandardHandle(-12);
            handles = Marshal.AllocHGlobal(3 * IntPtr.Size);
            Marshal.Copy(new[] { startup.Input, startup.Output, startup.Error }, 0, handles, 3);
            Check(UpdateProcThreadAttribute(startup.Attributes, 0, new IntPtr(0x00020002), handles, new IntPtr(3 * IntPtr.Size), IntPtr.Zero, IntPtr.Zero));
            if (sandboxed) Check(UpdateProcThreadAttribute(startup.Attributes, 0, new IntPtr(0x00020009), security,
                new IntPtr(Marshal.SizeOf(typeof(Capabilities))), IntPtr.Zero, IntPtr.Zero));
            job = CreateJobObject(IntPtr.Zero, null);
            Check(job != IntPtr.Zero);
            JobLimits limits = new JobLimits { Flags = CloseKillsJob };
            Check(SetInformationJobObject(job, 9, ref limits, Marshal.SizeOf(typeof(JobLimits))));
            string[] command = args.Skip(4).Select(Quote).ToArray();
            Check(CreateProcess(args[4], new StringBuilder(string.Join(" ", command)), IntPtr.Zero, IntPtr.Zero,
                true, ExtendedStartup | NoWindow | Suspended, IntPtr.Zero, args[3], ref startup, out child));
            Check(AssignProcessToJobObject(job, child.Process));
            Check(ResumeThread(child.Thread) != uint.MaxValue);
            uint timeout = uint.MaxValue;
            long deadline;
            if (sandboxed && long.TryParse(Environment.GetEnvironmentVariable("STUDY6_WALL_DEADLINE_MS"), out deadline))
                timeout = (uint)Math.Min(uint.MaxValue - 1, Math.Max(0, deadline - DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()));
            uint waited = WaitForSingleObject(child.Process, timeout);
            if (waited == WaitTimeout) return 124;
            if (waited != 0) throw new InvalidOperationException("Failed to wait for the isolated process.");
            int code;
            Check(GetExitCodeProcess(child.Process, out code));
            return code;
        }
        finally
        {
            if (child.Process != IntPtr.Zero) TerminateProcess(child.Process, 1);
            foreach (IntPtr handle in new[] { job, child.Process, child.Thread, startup.Input, startup.Output, startup.Error })
                if (handle != IntPtr.Zero) CloseHandle(handle);
            if (initialized) DeleteProcThreadAttributeList(startup.Attributes);
            foreach (IntPtr allocation in new[] { startup.Attributes, startup.Desktop, handles, security, entries })
                if (allocation != IntPtr.Zero) Marshal.FreeHGlobal(allocation);
            if (container != IntPtr.Zero) FreeSid(container);
        }
    }

    public static int Main(string[] args)
    {
        try
        {
            string launcher = System.Reflection.Assembly.GetExecutingAssembly().Location;
            string targetFile = launcher + ".target";
            if (File.Exists(targetFile))
            {
                string target = File.ReadAllText(targetFile).Trim();
                foreach (string key in new[] { "CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN" })
                    Environment.SetEnvironmentVariable(key, null, EnvironmentVariableTarget.Process);
                AddPowerShellTools(launcher, args);
                return Launch(new[] { "tool", "", "", Directory.GetCurrentDirectory(), target }.Concat(args).ToArray());
            }
            if (args[0] == "run") return Launch(args);
            if (args[0] == "headless") return Headless(args);
            if (args[0] == "proof")
            {
                Console.WriteLine(IsVisible(GetProcessWindowStation()) ? "visible" : "non-interactive");
                return 0;
            }
            if (args[0] == "traverse") return Traverse(args[1] != "remove", args[2], args[3], args[1] == "list");
            if (args[0] == "remove")
            {
                Marshal.ThrowExceptionForHR(DeleteAppContainerProfile(args[1]));
                return 0;
            }
            IntPtr sid;
            Marshal.ThrowExceptionForHR(CreateAppContainerProfile(args[1], "Study 6", "Scratch benchmark", IntPtr.Zero, 0, out sid));
            try { Console.WriteLine(new SecurityIdentifier(sid).Value); }
            finally { FreeSid(sid); }
            return 0;
        }
        catch (Exception error)
        {
            Console.Error.WriteLine("Isolation launcher: " + error.Message);
            return 1;
        }
    }
}
