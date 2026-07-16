import { BrowserRouter, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

// Import các trang (sẽ tạo sau)
import HomePage from "./pages/HomePage";
import EmployeePage from "./pages/EmployeePage";

function App() {
  return (
    <BrowserRouter>
    <div className='container-fluid mt-4'> 
        <Routes>
            <Route path="/"          element={<HomePage />} />
            <Route path="/employee/create"          element={<EmployeePage />} />
            <Route path="*" element={<HomePage />} /> 
        </Routes>
    </div>      
    </BrowserRouter>
  );
}
export default App;