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

   //this is the service token
    const jwt = authService.token;

    //this is the authorisation request
    const authRequest = req.url.startsWith(`${environment.apiUri}/`) && jwt
    ? req.clone({setHeaders:{Authorization:`Bearer ${jwt}`}}):req;

    //401 shouldnt log the user out 
    const isSessionCall = req.url.endsWith('/login')
    || req.url.endsWith('/refresh')
    || req.url.endsWith('/logout');


    return next(authRequest).pipe(
        catchError((err)=>{
            console.log('Request failed'+err.status);

            //handle missing or invalid jwt (401)
            if(err.status === 401 && !isSessionCall){ //refreshing the page shouldnt logout the user 
                authService.logout();//logout the user
                router.navigate(['/payments']);//navigate to the login page
            }
            return throwError(()=> err);
        })
    )
}