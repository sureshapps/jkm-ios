import { Component, lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { I18nProvider, useI18n } from './i18n';
import { SessionProvider } from './components/session';
import { Shell } from './components/shell';
import { MembershipSheet } from './components/membership';
import { NavBar, StateView, ToastProvider } from './components/ui';
import Home from './pages/Home';

const Stores = lazy(() => import('./pages/Stores'));
const Merchant = lazy(() => import('./pages/Merchant'));
const VoucherPage = lazy(() => import('./pages/Vouchers').then((m) => ({ default: m.VoucherPage })));
const Scan = lazy(() => import('./pages/Scan'));
const Services = lazy(() => import('./pages/Services'));
const Vouchers = lazy(() => import('./pages/Vouchers'));
const Profile = lazy(() => import('./pages/Profile'));
const members = () => import('./pages/MemberPages');
const Giveaway = lazy(() => members().then((m) => ({ default: m.GiveawayPage })));
const Referral = lazy(() => members().then((m) => ({ default: m.ReferralPage })));
const Notifications = lazy(() => members().then((m) => ({ default: m.NotificationsPage })));
const History = lazy(() => members().then((m) => ({ default: m.HistoryPage })));
const auth = () => import('./pages/Auth');
const Login = lazy(() => auth().then((m) => ({ default: m.Login })));
const Register = lazy(() => auth().then((m) => ({ default: m.Register })));
const Forgot = lazy(() => auth().then((m) => ({ default: m.Forgot })));

function CrashView() {
  const { t } = useI18n();
  return <div className="page narrow"><StateView level={1} alert mascot="cry" title={t('crash')} body={t('crashBody')}><button type="button" className="btn primary" onClick={() => location.reload()}>{t('reload')}</button></StateView></div>;
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <CrashView /> : this.props.children;
  }
}
function NotFound() {
  const { t } = useI18n();
  return <div className="page narrow"><NavBar title={t('notFound')} /><StateView level={1} mascot="confused" title={t('notFound')} body={t('notFoundBody')}><Link className="btn primary" to="/">{t('goHome')}</Link></StateView></div>;
}
const Wait = () => <div className="page bones tall" aria-hidden="true"><i className="bone w40 h" /><i className="bone block" /><i className="bone block" /></div>;
const lazyEl = (el: ReactNode) => <Suspense fallback={<Wait />}>{el}</Suspense>;

/** Paths match the live site, so shared links and referral links keep working. */
export default function App() {
  return (
    <I18nProvider>
      <Boundary>
        <SessionProvider>
          <ToastProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Routes>
                <Route element={<Shell />}>
                  <Route index element={<Home />} />
                  <Route path="all_stores" element={lazyEl(<Stores />)} />
                  <Route path="details/:id" element={lazyEl(<Merchant />)} />
                  <Route path="scan" element={lazyEl(<Scan />)} />
                  <Route path="categories" element={lazyEl(<Services />)} />
                  <Route path="promotions" element={lazyEl(<Vouchers />)} />
                  <Route path="promotions/:id" element={lazyEl(<VoucherPage />)} />
                  <Route path="giveaway" element={lazyEl(<Giveaway />)} />
                  <Route path="referral" element={lazyEl(<Referral />)} />
                  <Route path="customer_profile" element={lazyEl(<Profile />)} />
                  <Route path="reward-history" element={lazyEl(<History />)} />
                  <Route path="notifications" element={lazyEl(<Notifications />)} />
                  <Route path="customer_login" element={lazyEl(<Login />)} />
                  <Route path="customer_register" element={lazyEl(<Register />)} />
                  <Route path="password-reset" element={lazyEl(<Forgot />)} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
              <MembershipSheet />
            </BrowserRouter>
          </ToastProvider>
        </SessionProvider>
      </Boundary>
    </I18nProvider>
  );
}
