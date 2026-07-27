import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import CreateInvoice from "./pages/CreateInvoice";
import CustomerManager from "./pages/CustomerManager";
import ItemManager from "./pages/ItemManager";
import Settings from "./pages/Settings";
import AllInvoices from "./pages/allinvoices";
import OpenCompany from "./pages/OpenCompany";
import BrokerInfo from "./pages/BrokerInfo";
import FBRInvoices from "./pages/FBRinvoices";
import BrokersInvoiceSummary from "./pages/BrokersInvoiceSummary";
import FBRPage from "./pages/FBRPage";
import SendToFBR from "./pages/sendtofbr";
import PrivateRoute from "./Components/PrivateRoute";
import MainLayout from "./Layout/MainLayout";
import ApprovedFBR from "./pages/ApprovedFBR";
import SendFBRInvoices from "./pages/SendFBRInvoices";
// import EditSummaryInvoice from "./pages/EditSummaryInvoice";
import UserList from "./pages/UserList";
import RolesList from "./pages/RolesList";
import ResponsePage from "./pages/responsepage"; // Import the new page
import { canAccessScreen } from "./Utils/permissionUtils";

// Permission Wrapper Component
const ProtectedByPermission = ({ screenKey, children }) => {
  return canAccessScreen(screenKey) ? children : <Navigate to="/unauthorized" replace />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route path="/Login" element={<Login />} />

        {/* Unauthorized Page (optional) */}

        {/* Protected Routes with Layout */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />
          <Route
            path="dashboard"
            element={
              <ProtectedByPermission screenKey="dashboard">
                <Dashboard />
              </ProtectedByPermission>
            }
          />
          <Route
            path="CreateInvoice"
            element={
              <ProtectedByPermission screenKey="new_invoices">
                <CreateInvoice />
              </ProtectedByPermission>
            }
          />
          <Route
            path="fbrinvoices"
            element={
              <ProtectedByPermission screenKey="fbr_invoices">
                <FBRInvoices />
              </ProtectedByPermission>
            }
          />
          <Route
            path="brokersummary"
            element={
              <ProtectedByPermission screenKey="brokers_summary">
                <BrokersInvoiceSummary />
              </ProtectedByPermission>
            }
          />
          <Route
            path="customers"
            element={
              <ProtectedByPermission screenKey="buyers">
                <CustomerManager />
              </ProtectedByPermission>
            }
          />
          <Route
            path="items"
            element={
              <ProtectedByPermission screenKey="items">
                <ItemManager />
              </ProtectedByPermission>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedByPermission screenKey="settings">
                <Settings />
              </ProtectedByPermission>
            }
          />
          <Route
            path="allinvoices"
            element={
              <ProtectedByPermission screenKey="all_invoices">
                <AllInvoices />
              </ProtectedByPermission>
            }
          />
          <Route
            path="company"
            element={
              <ProtectedByPermission screenKey="company">
                <OpenCompany />
              </ProtectedByPermission>
            }
          />
          <Route
            path="brokerinfo"
            element={
              <ProtectedByPermission screenKey="brokers">
                <BrokerInfo />
              </ProtectedByPermission>
            }
          />
          <Route
            path="fbr"
            element={
              <ProtectedByPermission screenKey="excel_import_invoice">
                <FBRPage />
              </ProtectedByPermission>
            }
          />
          <Route
            path="sendtofbr"
            element={
              <ProtectedByPermission screenKey="send_to_fbr">
                <SendToFBR />
              </ProtectedByPermission>
            }
          />
          <Route
            path="approvedfbr"
            element={
              <ProtectedByPermission screenKey="approve_fbr">
                <ApprovedFBR />
              </ProtectedByPermission>
            }
          />
          <Route
            path="sendfbrinvoices"
            element={
              <ProtectedByPermission screenKey="send_fbr_invoices">
                <SendFBRInvoices />
              </ProtectedByPermission>
            }
          />
          {/* <Route path="editsummaryinvoice" element={<EditSummaryInvoice />} /> */}

          {/* New Screens */}
          <Route
            path="users"
            element={
              <ProtectedByPermission screenKey="users">
                <UserList />
              </ProtectedByPermission>
            }
          />
          <Route
            path="roles"
            element={
              <ProtectedByPermission screenKey="roles">
                <RolesList />
              </ProtectedByPermission>
            }
          />
          
          {/* New ResponsePage route */}
          <Route
            path="responsepage"
            element={
              <ProtectedByPermission screenKey="response">
                <ResponsePage />
              </ProtectedByPermission>
            }
          />
        </Route>
        
        {/* Catch-all route for unauthorized/404 - add if needed */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;