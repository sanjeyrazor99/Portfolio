import { Route, Switch, Router } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import NotFound from "./pages/NotFound";
import Professional from "./pages/Professional";
import { portfolioBase } from "./lib/portfolioBase";

export default function App() {
  return (
    <ErrorBoundary>
      <Router base={portfolioBase.replace(/\/$/, "")} ssrPath={portfolioBase}>
        <Switch>
          <Route path="/" component={Professional} />
          <Route path="/professional" component={Professional} />
          <Route component={NotFound} />
        </Switch>
      </Router>
    </ErrorBoundary>
  );
}
