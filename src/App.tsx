import { Redirect, Route, Switch } from 'wouter';
import { AppLayout } from './components/layout/AppLayout';
import { HuntsPage } from './pages/HuntsPage';
import { MyHuntsPage } from './pages/MyHuntsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SignInPage } from './pages/SignInPage';

function App() {
  return (
    <Switch>
      <Route path="/login" component={SignInPage} />

      <Route>
        <AppLayout>
          <Switch>
            <Route path="/hunts" component={HuntsPage} />
            <Route path="/my-hunts" component={MyHuntsPage} />
            <Route path="/profile" component={ProfilePage} />
            <Redirect to="/hunts" replace />
          </Switch>
        </AppLayout>
      </Route>
    </Switch>
  );
}

export default App;
