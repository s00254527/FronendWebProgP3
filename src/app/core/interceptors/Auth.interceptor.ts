import{inject} from '@angular/core';
import {Router} from '@angular/router';
import {AuthCustom} from '../auth/auth-custom';
import {HttpClient} from '@angular/common/http';
import {catchError,throwError} from 'rxjs';
import {HttpInterceptorFn} from '@angular/common/http';
import {environment} from '../../enviroments/environment.development';


export const AuthInterceptor: HttpInterceptorFn =(req, next) => {
    const router = inject(Router);
    const authService = inject(AuthCustom);

   
    const jwt = authService.token;

    const authRequest = req.url.startsWith(`${environment.apiUri}/`) && jwt
    ? req.clone({setHeaders:{Authorization:`Bearer ${jwt}`}}):req


    return next(authRequest).pipe(
        catchError((err)=>{
            console.log('Request failed'+err.status);

            //handle missing or invalid jwt (401)
            if(err.status === 401){ //if missing or invalid 
                authService.logout();//logout the user
                router.navigate(['/payments']);//navigate to the login page
            }
            return throwError(()=> err);
        })
    )
}