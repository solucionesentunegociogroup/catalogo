// «SETN Soporte.app»: abre la página de soporte en el navegador y, si la Mac ya
// tiene TeamViewer instalado, también lo abre. Luego se cierra.
#import <Cocoa/Cocoa.h>
int main(void) {
  @autoreleasepool {
    NSString *pagina = @"https://solucionesentunegociogroup.github.io/catalogo/soporte/";
    NSWorkspace *mac = [NSWorkspace sharedWorkspace];
    BOOL abierta = [mac openURL:[NSURL URLWithString:pagina]];
    // Normal, Host (acceso sin nadie enfrente) o QuickSupport: el primero que haya.
    for (NSString *id in @[ @"com.teamviewer.TeamViewer", @"com.teamviewer.TeamViewerHost", @"com.teamviewer.TeamViewerQS" ]) {
      NSURL *programa = [mac URLForApplicationWithBundleIdentifier:id];
      if (programa && [mac openURL:programa]) break;
    }
    if (abierta) return 0;
    [NSApplication sharedApplication];
    [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
    [NSApp activateIgnoringOtherApps:YES];
    NSAlert *a = [NSAlert new];
    a.messageText = @"No se pudo abrir el navegador";
    a.informativeText = [@"Entra a: " stringByAppendingString:pagina];
    [a runModal];
    return 1;
  }
}
