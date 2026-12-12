import { Component,inject,signal } from '@angular/core';
import {NonNullableFormBuilder,ReactiveFormsModule,Validators} from '@angular/forms';
import {Router,RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatButton,MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {AuthCustom} from '../../../core/auth/auth-custom';
import {LoginUserDto} from '../../../core/models/user';
import { MatInputModule } from '@angular/material/input';
//these are all of the imports that you have give me 

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule,RouterLink,MatFormFieldModule,MatInputModule,MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthCustom);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  readonly submitting = signal(false);
  readonly loginForm = this.fb.group(
    {
      email:['',[Validators.required,Validators.email]],
      password:['',[Validators.required,Validators.minLength(6)]]
    });

    onSubmit():void{
      if(this.loginForm.invalid) return;

      const {email,password} = this.loginForm.getRawValue();
      const userCredentials :LoginUserDto = {email,password};
      this.submitting.set(true);
      //this is passing this into the auth service
      this.authService
      .login(userCredentials)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next:() => this.router.navigateByUrl('/'),
        error:() => this.openErrorSnackBar('incorrect email or password')
      });
    }
    //this is the error with the message that it outputs to the user if 
    //they submit something incorrect
    private openErrorSnackBar(message:string):void{
      this.snackBar.open(message,'Dismiss',{
        duration:1500,
        panelClass:['error-snackbar']
      });
    }
}
