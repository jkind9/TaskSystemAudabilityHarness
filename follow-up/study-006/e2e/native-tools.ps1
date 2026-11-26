function Invoke-StudyProgram {
    param([string]$File, [object[]]$Arguments)

    $spec = New-Object System.Diagnostics.ProcessStartInfo
    $spec.FileName = $File
    $root = $env:STUDY6_REPO_ROOT
    $location = (Get-Location -PSProvider FileSystem).ProviderPath
    $spec.WorkingDirectory = if ($location -and $location.StartsWith("$root\", [StringComparison]::OrdinalIgnoreCase)) {
        $location
    } else {
        $root
    }
    $spec.UseShellExecute = $false
    $spec.CreateNoWindow = $true
    $spec.RedirectStandardOutput = $true
    $spec.RedirectStandardError = $true
    $spec.Arguments = (($Arguments | ForEach-Object {
        '"' + [regex]::Replace([string]$_, '(\\*)("|$)', '$1$1$2').Replace('"', '\"') + '"'
    }) -join ' ')

    $process = [System.Diagnostics.Process]::Start($spec)
    if ($null -eq $process) { $global:LASTEXITCODE = 1; return }
    try {
        $output = $process.StandardOutput.ReadToEndAsync()
        $errors = $process.StandardError.ReadToEndAsync()
        $process.WaitForExit()
        $global:LASTEXITCODE = $process.ExitCode
        if ($errors.Result) { [Console]::Error.Write($errors.Result) }
        if ($output.Result) { $output.Result.TrimEnd("`r", "`n") -split "\r?\n" }
    } finally {
        $process.Dispose()
    }
}
