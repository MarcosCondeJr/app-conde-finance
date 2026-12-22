import { createBrowserRouter, Navigate } from "react-router-dom";
import { PATHS } from "./paths";
import Login from "../pages/Login";
import AuthLayout from "../components/layout/AuthLayout";
import ProtectedRoute from "./ProtectedRoute";
import { Layout } from "../components/layout/Layout";
import DashboardPage from "../pages/DashboardPage";
import Register from "@/pages/Register";
import NotFoundPage from "@/pages/NotFoundPage";
import AccountPage from "@/pages/AccountPage";
import AccountDetailPage from "@/pages/AccountDetailPage";
import CategoryPage from "@/pages/CategoryPage";
import TransactionPage from "@/pages/TransactionPage";
import RecurringExpensePage from "@/pages/RecurringExpensePage";
import MonthlyBalancePage from "@/pages/MonthlyBalancePage";
import UsersPage from "@/pages/UsersPage";
import AdminRoute from "./AdminRoute";

export const router = createBrowserRouter([
    { path: "/", element: <Navigate to={PATHS.home} replace /> },

    {
        element: <AuthLayout />,
        children: [
            { path: PATHS.login, element: <Login /> },
            { path: PATHS.register, element: <Register /> },
        ],
    },

    {
        element: <ProtectedRoute />,
        children: [
            {
                element: <Layout />,
                children: [
                    { path: PATHS.home, element: <DashboardPage /> },
                    { path: PATHS.accounts, element: <AccountPage /> },
                    { path: PATHS.accountDetail, element: <AccountDetailPage /> },
                    { path: PATHS.categories, element: <CategoryPage /> },
                    { path: PATHS.transactions, element: <TransactionPage /> },
                    { path: PATHS.recurring, element: <RecurringExpensePage /> },
                    { path: PATHS.balance, element: <MonthlyBalancePage /> },
                    {
                        element: <AdminRoute />,
                        children: [
                            { path: PATHS.users, element: <UsersPage /> },
                        ],
                    },
                ]
            }
        ]
    },

    { path: "*", element: <NotFoundPage />},
])