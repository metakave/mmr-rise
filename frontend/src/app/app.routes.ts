import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { AboutMmrComponent } from './pages/about-mmr/about-mmr.component';
import { AboutRiseComponent } from './pages/about-rise/about-rise.component';
import { ServicesComponent } from './pages/services/services.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { CourseDetailComponent } from './pages/courses/course-detail.component';
import { SpeakingComponent } from './pages/speaking/speaking.component';
import { MediaComponent } from './pages/media/media.component';
import { BookingComponent } from './pages/booking/booking.component';
import { ContactComponent } from './pages/contact/contact.component';
import { ConnectComponent } from './pages/connect/connect.component';
import { FaqComponent } from './pages/faq/faq.component';
import { StoreComponent } from './pages/store/store.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { PaymentResultComponent } from './pages/payment-result/payment-result.component';
import { TechriseComponent } from './pages/techrise/techrise.component';
import { TrainingPortfolioComponent } from './pages/training-portfolio/training-portfolio.component';
import { BlockPageComponent } from './pages/block-page/block-page.component';
import { BlogListComponent } from './pages/blog/blog-list.component';
import { BlogPostComponent } from './pages/blog/blog-post.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'MMR Rise | Mohammad Mukhlesur Rahman - Executive Coach & Strategic Advisor' },
  { path: 'about-mmr', component: AboutMmrComponent, title: 'About Mohammad Mukhlesur Rahman | Executive Leadership' },
  { path: 'about-rise', component: AboutRiseComponent, title: 'About MMR Rise | Firm Vision & Service Catalog' },
  { path: 'services', component: ServicesComponent, title: 'Coaching, Training, Advisory & TechRise | MMR Rise' },
  { path: 'training-portfolio', component: TrainingPortfolioComponent, title: 'Corporate Training Portfolio (24 Programs) | MMR Rise' },
  { path: 'techrise', component: TechriseComponent, title: 'TechRise | Technology Localization & Market Access in Bangladesh' },
  { path: 'coaching-sessions', component: StoreComponent, title: 'Coaching Sessions Store | MMR Rise' },
  { path: 'checkout', component: CheckoutComponent, title: 'Checkout | MMR Rise' },
  { path: 'payment/:status', component: PaymentResultComponent, title: 'Payment Status | MMR Rise' },
  { path: 'courses', component: CoursesComponent, title: 'Course Sales - Online & Offline | MMR Academy' },
  { path: 'courses/:id', component: CourseDetailComponent, title: 'Course Details | MMR Academy' },
  { path: 'speaking', component: SpeakingComponent, title: 'Speaking Engagements & Keynotes | Mukhlesur Rahman' },
  { path: 'media', component: MediaComponent, title: 'Media & Thought Leadership | MMR Rise' },
  { path: 'booking', component: BookingComponent, title: 'Paid Consultation Booking | MMR Rise' },
  { path: 'connect', component: ConnectComponent, title: 'Message & Booking | MMR Rise' },
  { path: 'contact', component: ContactComponent, title: 'Contact Office | MMR Rise' },
  { path: 'faq', component: FaqComponent, title: 'Frequently Asked Questions (FAQ) | MMR Rise' },
  { path: 'blog', component: BlogListComponent, title: 'Blog | MMR Rise' },
  { path: 'blog/:slug', component: BlogPostComponent, title: 'Blog | MMR Rise' },
  { path: ':slug', component: BlockPageComponent },
  { path: '**', redirectTo: '' }
];
