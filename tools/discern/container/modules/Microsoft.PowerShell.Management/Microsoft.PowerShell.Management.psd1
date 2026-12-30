# Lists every command of the Windows module, so that PowerShell finds this folder first. Items.dll holds three of them.
@{
    NestedModules = 'C:\Windows\System32\WindowsPowerShell\v1.0\Modules\Microsoft.PowerShell.Management\Microsoft.PowerShell.Management.psd1', 'Items.dll'
    ModuleVersion = '3.1.0.0'
    FunctionsToExport = @()
    AliasesToExport = 'gcb', 'scb', 'gin', 'gtz', 'stz'
    CmdletsToExport = @('Remove-Item', 'Move-Item', 'Rename-Item',
        'Add-Content', 'Clear-Content', 'Clear-ItemProperty', 'Join-Path', 'Convert-Path', 'Copy-ItemProperty',
        'Get-EventLog', 'Clear-EventLog', 'Write-EventLog', 'Limit-EventLog', 'Show-EventLog', 'New-EventLog',
        'Remove-EventLog', 'Get-ChildItem', 'Get-Content', 'Get-ItemProperty', 'Get-ItemPropertyValue', 'Get-WmiObject',
        'Invoke-WmiMethod', 'Move-ItemProperty', 'Get-Location', 'Set-Location', 'Push-Location', 'Pop-Location',
        'New-PSDrive', 'Remove-PSDrive', 'Get-PSDrive', 'Get-Item', 'New-Item', 'Set-Item',
        'Copy-Item', 'Clear-Item', 'Invoke-Item', 'Get-PSProvider', 'New-ItemProperty', 'Split-Path',
        'Test-Path', 'Get-Process', 'Stop-Process', 'Wait-Process', 'Debug-Process', 'Start-Process',
        'Remove-ItemProperty', 'Remove-WmiObject', 'Rename-ItemProperty', 'Register-WmiEvent', 'Resolve-Path', 'Get-Service',
        'Stop-Service', 'Start-Service', 'Suspend-Service', 'Resume-Service', 'Restart-Service', 'Set-Service',
        'New-Service', 'Set-Content', 'Set-ItemProperty', 'Set-WmiInstance', 'Get-Transaction', 'Start-Transaction',
        'Complete-Transaction', 'Undo-Transaction', 'Use-Transaction', 'New-WebServiceProxy', 'Get-HotFix', 'Test-Connection',
        'Enable-ComputerRestore', 'Disable-ComputerRestore', 'Checkpoint-Computer', 'Get-ComputerRestorePoint', 'Restart-Computer', 'Stop-Computer',
        'Restore-Computer', 'Add-Computer', 'Remove-Computer', 'Test-ComputerSecureChannel', 'Reset-ComputerMachinePassword', 'Rename-Computer',
        'Get-ControlPanelItem', 'Show-ControlPanelItem', 'Clear-Recyclebin', 'Get-Clipboard', 'Set-Clipboard', 'Get-ComputerInfo',
        'Get-TimeZone', 'Set-TimeZone')
}
