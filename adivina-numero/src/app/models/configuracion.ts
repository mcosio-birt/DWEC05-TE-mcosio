// Modelo de datos: guarda la configuración que introduce el jugador
export class Configuracion {
  constructor(
    public nombre: string,
    public apellido: string,
    public rango: number,
    public intentos: number
  ) {}
}
