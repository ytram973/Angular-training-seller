import { Routes } from '@angular/router';
import { FormListComponent } from './components/from/form';
import { Cart } from './components/cart/cart';
import { SignInForm } from './components/sign-in-form/sign-in-form';
import { SignUpForm } from './components/sign-up-form/sign-up-form';


export const routes: Routes = [
    { path: '', component: FormListComponent },
    { path: 'cart', component: Cart },
    { path: 'signIn', component: SignInForm },
    { path: 'signUp', component: SignUpForm }
];
