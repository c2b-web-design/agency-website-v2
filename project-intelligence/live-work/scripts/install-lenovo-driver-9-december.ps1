# 9 December 2026 - installs ONLY the pending "Lenovo System Driver Update" from Windows Update.
# Run in an ADMINISTRATOR Windows PowerShell, when no other update is installing (0x80240016 otherwise).
$s = New-Object -ComObject Microsoft.Update.Session
$found = $s.CreateUpdateSearcher().Search("IsInstalled=0 and Type='Driver'").Updates | Where-Object { $_.Title -like 'Lenovo System Driver Update*' }
if (-not $found) { "Lenovo update not found - it may already be installed." } else {
  $list = New-Object -ComObject Microsoft.Update.UpdateColl; $found | ForEach-Object { [void]$list.Add($_); "Found: " + $_.Title }
  $dl = $s.CreateUpdateDownloader(); $dl.Updates = $list; [void]$dl.Download()
  $inst = $s.CreateUpdateInstaller(); $inst.Updates = $list; $r = $inst.Install()
  "Result: " + @{2='Succeeded';3='Succeeded with errors';4='FAILED';5='Aborted'}[[int]$r.ResultCode] + "   code 0x{0:X8}" -f $r.HResult + "   restart needed: " + $r.RebootRequired
}
