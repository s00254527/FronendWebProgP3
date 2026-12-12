import { Component,inject,OnInit,signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthCustom } from '../../../core/auth/auth-custom';


@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule,RouterLink,MatFormFieldModule,MatInputModule,MatButtonModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
//injecting all that I need for this form, using the auth service to create this 
  public formBuilder = inject(NonNullableFormBuilder);
  private authService = inject(AuthCustom);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  //getting the vlues for submitting and leaving the placeholders
  //for such, adding validaiton and requiring it for the inputs
  readonly submitting= signal(false);
  readonly registerForm = this.formBuilder.group({
    name:['',[Validators.required]],
    email:['',[Validators.required]],
    password:['',[Validators.required,Validators.minLength(6)]],
  });

//on submitting the form 
  onSubmit():void{
    //if its invalid (checked via above)
    if(this.registerForm.invalid) return;

    //if its correct then setting it off then putting the user back to login page. 
    this.submitting.set(true);
    this.authService
    .addUser(this.registerForm.getRawValue())
    .pipe(finalize(()=> this.submitting.set(false)))
    .subscribe({
      next:() => this.router.navigateByUrl('/login'),
      error:() => this.snackBar.open('Registration failed','Dismiss',{duration:3000}),
    });
  }
}
