import { Route, Switch } from 'wouter';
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
import { NotFoundPage } from './pages/NotFoundPage';
import { PlayPage } from './pages/PlayPage';
import { ReadyPage } from './pages/ReadyPage';
import { ResultPage } from './pages/ResultPage';
import { RequireAuth } from './auth/RequireAuth';

const tabPaths = /^\/(hunts|my-hunts|profile|crews)$/;

function App() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/login" component={SignInPage} />
      <Route path="/signup" component={SignUpPage} />
      <Route>
        <RequireAuth>
          <Switch>
            <Route path="/hunts/:id/leaderboard" component={LeaderboardPage} />
            <Route path="/hunts/:id/ready" component={ReadyPage} />
            <Route path="/hunts/:id/play" component={PlayPage} />
            <Route path="/hunts/:id/result" component={ResultPage} />
            <Route path="/hunts/:id" component={HuntDetailPage} />
            <Route path={tabPaths}>
              <AppLayout>
                <Switch>
                  <Route path="/hunts" component={HuntsPage} />
                  <Route path="/my-hunts" component={MyHuntsPage} />
                  <Route path="/profile" component={ProfilePage} />
                  <Route path="/crews" component={CrewsPage} />
                </Switch>
              </AppLayout>
            </Route>
            <Route component={NotFoundPage} />
          </Switch>
        </RequireAuth>
      </Route>
    </Switch>
  );
}

export default App;
