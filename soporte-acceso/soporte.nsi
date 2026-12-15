; Acceso directo «Soporte Tecnico.exe»: abre la página de soporte en el navegador y se cierra.
; No instala nada ni pide permisos de administrador. Para compilar: zsh soporte-acceso/compilar.sh
Unicode true
!define PAGINA "https://solucionesentunegociogroup.github.io/catalogo/soporte/"
Name "Soporte técnico"
OutFile "${SALIDA}"
Icon "soporte.ico"
RequestExecutionLevel user
SilentInstall silent
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Soporte técnico"
VIAddVersionKey "CompanyName" "Soluciones en tu Negocio"
VIAddVersionKey "FileDescription" "Soporte técnico - Soluciones en tu Negocio"
VIAddVersionKey "FileVersion" "1.0.0.0"
VIAddVersionKey "LegalCopyright" "Soluciones en tu Negocio"
Section
  ClearErrors
  ExecShell "open" "${PAGINA}"
  IfErrors 0 listo
  MessageBox MB_ICONEXCLAMATION|MB_OK "No se pudo abrir el navegador. Entra a:$\r$\n${PAGINA}"
  listo:
SectionEnd
