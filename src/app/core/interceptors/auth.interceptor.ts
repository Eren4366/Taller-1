import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const usuarioGuardado = sessionStorage.getItem('usuario');

  if (usuarioGuardado != null) {
    const usuario = JSON.parse(usuarioGuardado);
    const token = usuario.token;

    if (token != null) {
        console.log('Token interceptor:', token);
        const nuevaPeticion = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(nuevaPeticion);
    }
}
  return next(req);
};