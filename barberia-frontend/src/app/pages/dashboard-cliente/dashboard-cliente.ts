import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-dashboard-cliente',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-cliente.html',
  styleUrls: ['./dashboard-cliente.css']
})
export class DashboardCliente implements OnInit {
  usuario: any = {
    id: null,
    nombre: '',
    telefono: '',
    email: '',
    password: ''
  };
  
  mensaje: string = '';
  tipoMensaje: string = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const usuarioLocal = localStorage.getItem('usuario');
    if (usuarioLocal) {
      const userParsed = JSON.parse(usuarioLocal);
      this.usuario = { ...userParsed, password: '' }; // Muestra datos al instante mientras carga la BD
      this.obtenerDatosDesdeBD();
    }
  }

  obtenerDatosDesdeBD() {
    this.http.get(`http://localhost:8080/api/usuarios/${this.usuario.id}`).subscribe({
      next: (data: any) => {
        this.usuario = { ...data, password: '' };
        this.cdr.detectChanges(); // Fuerza a Angular a pintar los datos al instante
      },
      error: (err) => console.error("Error al obtener los datos", err)
    });
  }

  guardarCambios() {
    this.http.put(`http://localhost:8080/api/usuarios/${this.usuario.id}`, this.usuario).subscribe({
      next: (res: any) => {
        this.mensaje = 'Datos actualizados correctamente';
        this.tipoMensaje = 'success';
        localStorage.setItem('usuario', JSON.stringify(res));
        this.cdr.detectChanges();

        setTimeout(() => {
          this.mensaje = '';
          this.cdr.detectChanges();
        }, 3000);
      },
      error: (err) => {
        this.mensaje = 'Error al actualizar los datos';
        this.tipoMensaje = 'error';
        this.cdr.detectChanges();
        console.error("Error al actualizar", err);
      }
    });
  }
}