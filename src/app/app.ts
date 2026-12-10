import { Component } from '@angular/core';
import { Configuracion } from './models/configuracion';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  static readonly RANGO_MINIMO = 4;

  // ---------- Ejercicio 1: datos del formulario ----------
  nombre: string = '';
  apellido: string = '';
  rango: number | null = null;
  intentos: number | null = null;

  configuracion: Configuracion | null = null;

  // ---------- Ejercicio 2: estado del juego ----------
  juegoIniciado: boolean = false;
  juegoTerminado: boolean = false;
  private numeroSecreto: number = 0;
  numeroIntroducido: number | null = null;
  intentosRestantes: number = 0;
  mensaje: string = '';
  historial: { numero: number; resultado: string }[] = [];

  get rangoMinimo(): number {
    return App.RANGO_MINIMO;
  }

  // ---------- Validaciones del ejercicio 1 ----------
  get nombreValido(): boolean {
    return this.nombre.trim() !== '';
  }

  get apellidoValido(): boolean {
    return this.apellido.trim() !== '';
  }

  get rangoValido(): boolean {
    return this.rango !== null && Number.isInteger(this.rango) && this.rango >= App.RANGO_MINIMO;
  }

  get intentosValido(): boolean {
    return this.intentos !== null && Number.isInteger(this.intentos) && this.intentos >= 1;
  }

  get formularioValido(): boolean {
    return this.nombreValido && this.apellidoValido && this.rangoValido && this.intentosValido;
  }

  get mensajeRango(): string {
    if (this.rango === null) return 'El rango no puede estar vacío';
    if (!Number.isInteger(this.rango)) return 'El rango debe ser un número entero';
    return `El número introducido es menor que el rango mínimo (${App.RANGO_MINIMO})`;
  }

  get mensajeIntentos(): string {
    if (this.intentos === null) return 'El número de intentos no puede estar vacío';
    if (!Number.isInteger(this.intentos)) return 'El número de intentos debe ser un número entero';
    return 'Debes tener al menos 1 intento';
  }

  // Botón "Recoger Datos": crea el objeto Configuracion y arranca la partida
  recogerDatos(): void {
    if (!this.formularioValido) return;

    this.configuracion = new Configuracion(
      this.nombre.trim(),
      this.apellido.trim(),
      this.rango as number,
      this.intentos as number
    );

    // Número aleatorio entre 0 y rango - 1 (si rango = 6 → 0..5)
    this.numeroSecreto = Math.floor(Math.random() * this.configuracion.rango);
    this.intentosRestantes = this.configuracion.intentos;
    this.historial = [];
    this.mensaje = '';
    this.numeroIntroducido = null;
    this.juegoTerminado = false;
    this.juegoIniciado = true;
  }

  // ---------- Validación del número a adivinar ----------
  get numeroValido(): boolean {
    return this.configuracion !== null
      && this.numeroIntroducido !== null
      && Number.isInteger(this.numeroIntroducido)
      && this.numeroIntroducido >= 0
      && this.numeroIntroducido < this.configuracion.rango;
  }

  get mensajeNumero(): string {
    if (this.numeroIntroducido === null) return 'Introduce un número';
    if (!Number.isInteger(this.numeroIntroducido)) return 'Debe ser un número entero';
    return `El número debe estar entre 0 y ${(this.configuracion?.rango ?? 1) - 1}`;
  }

  // Botón "Enviar": compara el número introducido con el secreto
  // Devuelve true si el intento se ha procesado (para limpiar el campo)
  enviar(): boolean {
    if (!this.numeroValido || this.juegoTerminado) return false;

    const numero = this.numeroIntroducido as number;
    const diferencia = this.numeroSecreto - numero;
    let resultado: string;

    if (diferencia === 0) {
      resultado = '¡Has ganado!';
    } else if (diferencia < 0) {
      resultado = 'Te pasaste';
    } else if (diferencia === 1) {
      resultado = 'Caliente';
    } else if (diferencia === 2) {
      resultado = 'Templado';
    } else {
      resultado = 'Frío';
    }

    this.intentosRestantes--;
    this.historial.push({ numero, resultado });
    this.mensaje = resultado;

    if (diferencia === 0) {
      this.juegoTerminado = true;
    } else if (this.intentosRestantes === 0) {
      this.juegoTerminado = true;
      this.mensaje = `${resultado}. Se acabaron los intentos: el número era ${this.numeroSecreto}`;
    }

    return true;
  }

  get haGanado(): boolean {
    return this.historial.length > 0 && this.historial[this.historial.length - 1].numero === this.numeroSecreto;
  }

  // Clase CSS según el mensaje (para colorear el resultado)
  claseDe(resultado: string): string {
    if (resultado.startsWith('¡Has ganado')) return 'ganado';
    if (resultado.startsWith('Te pasaste')) return 'pasaste';
    if (resultado.startsWith('Caliente')) return 'caliente';
    if (resultado.startsWith('Templado')) return 'templado';
    return 'frio';
  }

  get claseResultado(): string {
    if (this.juegoTerminado && !this.haGanado) return 'perdido';
    return this.claseDe(this.mensaje);
  }

  get porcentajeIntentos(): number {
    if (!this.configuracion) return 0;
    return (this.intentosRestantes / this.configuracion.intentos) * 100;
  }

  // Vuelve al formulario inicial (desbloquea los campos)
  nuevaPartida(): void {
    this.juegoIniciado = false;
    this.juegoTerminado = false;
    this.configuracion = null;
    this.historial = [];
    this.mensaje = '';
    this.numeroIntroducido = null;
  }
}
