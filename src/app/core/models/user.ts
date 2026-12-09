//this is the user model
export interface User{
    _id?:string;
    name:string;
    email:string;
   
}
//this is the register 'users' model
export interface RegisterUserDto{
    name:string;
    email:string;
    password:string;
}
//this is for logging in 
export interface LoginUserDto{
    email:string;
    password:string;
}
//all of the above is based on your worksheets