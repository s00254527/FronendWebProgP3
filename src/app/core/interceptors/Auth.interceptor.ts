import{inject} from '@angular/core';
import {Router} from '@angular/router';
import {AuthCustom} from '../auth/auth-custom';
import {HttpClient} from '@angular/common/http';
import {catchError,throwError} from 'rxjs';
import {HttpInterceptorFn} from '@angular/common/http';

export const AuthInterceptor: HttpInterceptorFn =(req, next) => {
    const router = inject(Router);
    const jwt = inject(AuthCustom);

    const apiUrl  = `http://localhost:3000/api/v1/`;
    const jwt = authService.token;
}