; Acceso directo «SETN Soporte.exe»: abre la página de soporte en el navegador y, si el
; equipo ya tiene TeamViewer instalado, también lo abre. Luego se cierra.
; No instala nada ni pide permisos de administrador. Para compilar: zsh soporte-acceso/compilar.sh
Unicode true
!include LogicLib.nsh
!include x64.nsh
!define PAGINA "https://solucionesentunegociogroup.github.io/catalogo/soporte/"
Name "SETN Soporte"
OutFile "${SALIDA}"
Icon "soporte.ico"
RequestExecutionLevel user
SilentInstall silent
VIProductVersion "1.1.0.0"
VIAddVersionKey "ProductName" "SETN Soporte"
VIAddVersionKey "CompanyName" "Soluciones en tu Negocio"
VIAddVersionKey "FileDescription" "Soporte técnico - Soluciones en tu Negocio"
VIAddVersionKey "FileVersion" "1.1.0.0"
VIAddVersionKey "LegalCopyright" "Soluciones en tu Negocio"
Section
  ClearErrors
  ExecShell "open" "${PAGINA}"
  IfErrors 0 listo
  MessageBox MB_ICONEXCLAMATION|MB_OK "No se pudo abrir el navegador. Entra a:$\r$\n${PAGINA}"
  listo:

  ; Dónde quedó TeamViewer: lo que dice su instalador y, si no, las carpetas de siempre.
  StrCpy $1 ""
  ${If} ${RunningX64}
    SetRegView 64
    ReadRegStr $0 HKLM "SOFTWARE\TeamViewer" "InstallationDirectory"
    Call Probar
    SetRegView 32
  ${EndIf}
  ReadRegStr $0 HKLM "SOFTWARE\TeamViewer" "InstallationDirectory"
  Call Probar
  StrCpy $0 "$PROGRAMFILES64\TeamViewer"
  Call Probar
  StrCpy $0 "$PROGRAMFILES32\TeamViewer"
  Call Probar
  ${If} $1 != ""
    ExecShell "open" "$1"
  ${EndIf}
SectionEnd

; Si en la carpeta $0 está TeamViewer, deja su ruta en $1 (gana la primera).
Function Probar
  ${If} $1 == ""
  ${AndIf} $0 != ""
  ${AndIf} ${FileExists} "$0\TeamViewer.exe"
    StrCpy $1 "$0\TeamViewer.exe"
  ${EndIf}
FunctionEnd
