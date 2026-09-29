import { Redirect, Route, Switch } from 'wouter';
import { AppLayout } from './components/layout/AppLayout';
import { HuntsPage } from './pages/HuntsPage';
import { MyHuntsPage } from './pages/MyHuntsPage';
import { ProfilePage } from './pages/ProfilePage';

function App() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/hunts" component={HuntsPage} />
        <Route path="/my-hunts" component={MyHuntsPage} />
        <Route path="/profile" component={ProfilePage} />
        <Redirect to="/hunts" replace />
      </Switch>
    </AppLayout>
  );
}

export default App;
