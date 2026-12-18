
import { createBrowserRouter } from "react-router-dom"
import ProductsList from "../features/products/components/productsList/ProductsList"
import Login from "../pages/panel/login/Login"
import Blog from "../pages/index/blog/Blog"
import Home from "../pages/index/home/Home"
import Cart from "../pages/index/Cart/Cart"
import Profile from "../pages/index/profile/Profile"
import Dashboard from "../pages/index/dashboard/Dashboard"
import ProductDetails from "../features/products/components/ProductDetails/ProductDetails"
import StoreLayout from "./layout/StoreLayout"
import PanelLayout, { PanelSection } from "./layout/panelLayout/PanelLayout"
import ProtectedRoute from "../components/auth/ProtectedRoutes"
import Register from "../pages/panel/register/Register"
import BlogDetails from "../pages/index/blogDetails/BlogDetails"
import AddProduct from "../features/products/components/addProduct/AddProduct"
import ProductsManagement from "../features/products/components/productsManagement/ProductsManagement"
import EditProduct from "../features/products/components/editProduct/EditProduct"
import CategoriesManagement from "../features/products/components/categoriesManagement/CategoriesManagement"
import OrdersManagement from "../features/orders/components/ordersManagement/OrdersManagement"
import UsersManagement from "../features/users/components/usersManagement/UsersManagement"
import CommentsManagement from "../features/comments/components/commentsManagement/CommentsManagement"
import PanelDashboard from "../features/dashboard/Dashboard"
import Unauthorized from "../pages/panel/unauthorized/Unauthorized"

export const router = createBrowserRouter(
    [
        {
            path: '/',
            element: <StoreLayout />,
            children: [
                { index: true, element: <Home /> },
                { path: 'products', element: <ProductsList /> },
                { path: 'products/category/:category', element: <ProductsList /> },
                { path: 'products/:id', element: <ProductDetails /> },
                { path: 'cart', element: <Cart /> },
                { path: 'blog', element: <Blog /> },
                { path: 'blog/:id', element: <BlogDetails /> },

                {
                    element: <ProtectedRoute allowedRoles={['user', 'admin']} />,
                    children: [
                        { path: 'profile', element: <Profile /> },
                        { path: 'dashboard', element: <Dashboard /> }
                    ]
                }
            ]
        },

        {
            path: '/login',
            element: <Login />
        },
        {
            path: '/register',
            element: <Register />
        },
        {
            path: '/unauthorized',
            element: <Unauthorized />
        },
        {
            path: '/panel',
            element: <PanelLayout />,
            children: [
                {
                    element: <ProtectedRoute allowedRoles={['admin']} />,
                    children: [
                        {
                            index: true,
                            element: <PanelDashboard />
                        },
                        {
                            path: 'products',
                            element: <ProductsManagement />
                        },
                        {
                            path: 'products/add',
                            element: <AddProduct />
                        },
                        {
                            path: 'products/:id/edit',
                            element: <EditProduct />
                        },
                        {
                            path: 'orders',
                            element: <OrdersManagement />
                        },
                        {
                            path: 'users',
                            element: <UsersManagement />
                        },
                        {
                            path: 'categories',
                            element: <CategoriesManagement />
                        },
                        {
                            path: 'comments',
                            element: <CommentsManagement />
                        },
                        {
                            path: 'reports',
                            element: <PanelSection section="reports" />
                        },
                        {
                            path: 'settings',
                            element: <PanelSection section="settings" />
                        }
                    ]
                }
            ]
        }
    ],
    {
        basename: import.meta.env.BASE_URL
    }
)
