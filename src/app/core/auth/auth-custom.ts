import { Injectable,computed,inject,signal } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable,map,tap,switchMap,catchError,of} from 'rxjs';
import {LoginUserDto,RegisterUserDto,User} from '../models/user';
import {Router} from '@angular/router';
import{environment} from '../../enviroments/environment.development';

//this is the model for the auth repsonse from the service 
interface AuthResponse{
  token:string;
  user:User;
}

@Injectable({
  providedIn: 'root',
})
export class AuthCustom {

private readonly apiURL = `${environment.apiUri}/auth`;


private http = inject(HttpClient);
private router = inject(Router);

//private readonly states for the compoents to use 
private readonly _token = signal<string | null>(null);
private readonly _currentUser = signal<User | null>(null);

//public readonly state for componets to use 
readonly curentUser = this._currentUser.asReadonly();
readonly isAuthenticated = computed(()=> this._token() !== null);

private expieryTimer?:ReturnType<typeof setTimeout>;

//getting the token stored 

//this is getting the token from the user
get token():string | null{
  return this._token();
}
//this is for registration
addUser(user:RegisterUserDto):Observable<User>{
  return this.http.post<User>(`${this.apiURL}/register`,user);
}

//logging the user in - easy part 
login(userCredentials:LoginUserDto):Observable<User>{
  return this.http
  .post<AuthResponse>(`${this.apiURL}/login`,userCredentials,{withCredentials:true})
  .pipe(
    //tapping the response getting the current user, the token and resetting the timer
    tap(res =>{
      this._token.set(res.token);
      this._currentUser.set(res.user);
      this.startExpieryTimer(res.token);
    }),
    map(res =>res.user)
  );
}

//so refreshing the page stops the user from being logged in 
restoreSession():Observable<unknown>{
  return this.refresh().pipe(
    switchMap(()=>this.http.get<User>(`${this.apiURL}/me`)),
    tap(user => this._currentUser.set(user)),
    catchError(() =>of(null))//no valid cookie, stay logged out
  )
}

//this is the logout method for users as its takes them to the login 
//page a resets the timer
logout():void{
  if(this.token){
    //sending this before clearing the token as the route needs it 
    this.http
    .post(`${this.apiURL}/logout`,{},{withCredentials:true})
    .subscribe({error:()=>{}});//resets everything 
  }
  clearTimeout(this.expieryTimer);
  this._token.set(null);
  this._currentUser.set(null);
  this.router.navigate(['/login']);
}
//no refresh method was given via the worksheet, so im adding this in here 
//this was from claude as I needed the help with how to create this. 
private refresh():Observable<{accessToken:string}>{
  return this.http
  .post<{accessToken:string}>(`${this.apiURL}/refresh`,{},{withCredentials:true})
  .pipe(
    tap(res =>{
      this._token.set(res.accessToken);
      this.startExpieryTimer(res.accessToken); //schedule the next one 
    })
  )
}


//private start expiery timer for the response timer on the token
//this is important as we need to have a short term token so the user can logIn sucessfully 
private startExpieryTimer(token:string):void{
  //this is the splitting of the token 
  const base64 = token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
  const payload = JSON.parse(atob(base64));
  const msLeft = payload.exp * 1000 - Date.now();

  //so this is to reset the timer when you login
  clearTimeout(this.expieryTimer);
  this.expieryTimer = setTimeout(()=> //so this was causing the problem
    this.refresh().subscribe({error:() => this.logout()}),
  Math.max(msLeft - 10_000,0));//this allows for the user to re-log back in automatically 10's before the tokens expiery. 
}




}
