import { HttpInterceptorFn } from '@angular/common/http';

import { NGROK_HEADERS } from '../config/api.config';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const usuarioGuardado = sessionStorage.getItem('usuario');
  const headers: Record<string, string> = { ...NGROK_HEADERS };

  if (usuarioGuardado != null) {
    const usuario = JSON.parse(usuarioGuardado);
    const token = usuario.token;

    if (token != null) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return next(req.clone({ setHeaders: headers }));
};
