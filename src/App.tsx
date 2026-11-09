import { Redirect, Route, Switch } from 'wouter';
import { AppLayout } from './components/layout/AppLayout';
import { CrewsPage } from './pages/CrewsPage';
import { HuntsPage } from './pages/HuntsPage';
import { MyHuntsPage } from './pages/MyHuntsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { HomePage } from './pages/HomePage';
import { HuntDetailPage } from './pages/HuntDetailPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { RequireAuth } from './auth/RequireAuth';

function App() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/login" component={SignInPage} />
      <Route path="/signup" component={SignUpPage} />
      <Route>
        <RequireAuth>
          <Switch>
            <Route path="/hunts/:id/leaderboard">
              <AppLayout hideTabBarOnPhones>
                <LeaderboardPage />
              </AppLayout>
            </Route>
            <Route path="/hunts/:id">
              <AppLayout hideTabBarOnPhones>
                <HuntDetailPage />
              </AppLayout>
            </Route>
            <Route>
              <AppLayout>
                <Switch>
                  <Route path="/hunts" component={HuntsPage} />
                  <Route path="/my-hunts" component={MyHuntsPage} />
                  <Route path="/profile" component={ProfilePage} />
                  <Route path="/crews" component={CrewsPage} />
                  <Redirect to="/hunts" replace />
                </Switch>
              </AppLayout>
            </Route>
          </Switch>
        </RequireAuth>
      </Route>
    </Switch>
  );
}

export default App;
