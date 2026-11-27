import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class Navbar implements OnInit {
  isLoggedIn: boolean = false;
  nombreUsuario: string = ''; 
  rolUsuario: string = ''; // <-- NUEVA VARIABLE PARA EL ROL

  constructor(private router: Router) {}

  ngOnInit() {
    this.checkLoginStatus();
  }

  checkLoginStatus() {
    const usuarioStr = localStorage.getItem('usuario');
    
    if (usuarioStr) {
      this.isLoggedIn = true;
      try {
        const usuario = JSON.parse(usuarioStr);
        this.nombreUsuario = usuario.nombre ? usuario.nombre.split(' ')[0] : 'Usuario';
        
        // Atrapamos el rol (si por alguna razón no tiene, asumimos que es cliente)
        this.rolUsuario = usuario.rol || 'CLIENTE'; 
      } catch (e) {
        this.nombreUsuario = usuarioStr;
        this.rolUsuario = 'CLIENTE';
      }
    } else {
      this.isLoggedIn = false;
      this.rolUsuario = '';
    }
  }

  cerrarSesion() {
    localStorage.removeItem('usuario');
    this.isLoggedIn = false;
    this.nombreUsuario = ''; 
    this.rolUsuario = ''; // Limpiamos el rol al salir
    this.router.navigate(['/home']).then(() => {
      window.location.reload(); 
    });
  }
}