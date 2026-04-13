import './loginForm.scss'
import HeroPng from '../../assets/hero.png'
import { useState } from 'react'

function loginView() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const ClickLogin = () => {
    console.log('登录按钮被点击了')
    console.log('用户名:', username)
    console.log('密码:', password)
    // 在这里可以添加登录逻辑，例如发送请求到服务器进行验证
  }

  return (
    <>
      <div className='LoginFrom'>
        <div className="logo">
          <img src={HeroPng} alt="Logo" />
        </div>
        <div className="title">用户登录</div>
        <div className="input">
          <form onSubmit={(e)=>{e.preventDefault(); ClickLogin();}}>
            <div className='name'>
              <span>用户名:</span>
              <input className='name-input' value={username} onChange={(e) => setUsername(e.target.value)} type="text" placeholder="请输入用户名" />
            </div>
            <div className='password'>
              <span>密码:</span>
              <input className='password-input' value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="请输入密码" />
            </div>
          </form>
        </div>
        <div className="button" onClick={ClickLogin}>
          登录
        </div>
      </div>
    </>
  )
}

export default loginView
