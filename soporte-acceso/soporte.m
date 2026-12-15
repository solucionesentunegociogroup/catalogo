// «Soporte Tecnico.app»: abre la página de soporte en el navegador y se cierra.
#import <Cocoa/Cocoa.h>
int main(void) {
  @autoreleasepool {
    NSString *pagina = @"https://solucionesentunegociogroup.github.io/catalogo/soporte/";
    if ([[NSWorkspace sharedWorkspace] openURL:[NSURL URLWithString:pagina]]) return 0;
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
