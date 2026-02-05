import { Routes } from '@angular/router';
import { FormListComponent } from './components/from/form';
import { Cart } from './components/cart/cart';
import { SignInForm } from './components/sign-in-form/sign-in-form';
import { SignUpForm } from './components/sign-up-form/sign-up-form';
import { TableauDeBord } from './components/tableau-de-bord/tableau-de-bord';
import { TrainingFormCrud } from './components/training-form-crud/training-form-crud';
import { authGuard } from './components/guards/auth.guard';
import { adminGuard } from './components/guards/admin.guard';


export const routes: Routes = [
    { path: '', component: FormListComponent },
    { path: 'cart', component: Cart, canActivate: [authGuard] },
    { path: 'signIn', component: SignInForm },
    { path: 'signUp', component: SignUpForm },
    { path: 'admin', component: TableauDeBord, canActivate: [adminGuard] },
    { path: 'admin/trainings/new', component: TrainingFormCrud, canActivate: [adminGuard] },
    { path: 'admin/trainings/:id/edit', component: TrainingFormCrud, canActivate: [adminGuard] },

];
