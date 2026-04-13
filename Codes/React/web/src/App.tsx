import {Routes,Route,BrowserRouter} from 'react-router-dom'
import LoginView from './pages/Login/LoginView'


// css 部分
import './reset.css'
import './App.css'

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginView />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
