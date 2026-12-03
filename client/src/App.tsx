import {Route,Switch,Router} from 'wouter';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './pages/NotFound';
import Home from './pages/Home';
import { portfolioBase } from "./lib/portfolioBase";
export default function App(){return <ErrorBoundary><Router base={portfolioBase.replace(/\/$/, "")} ssrPath={portfolioBase}><Switch><Route path="/" component={Home}/><Route component={NotFound}/></Switch></Router></ErrorBoundary>;}
