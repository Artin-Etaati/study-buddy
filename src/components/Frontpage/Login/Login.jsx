import {useEffect, useState} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import classes from '@/css/Login/Login.module.css'
import { UserAuth } from '@/AuthContext';

const Frontpage = ({isSignup}) => {
  const[email, setEmail] = useState('');
  const[password, setPassword] = useState('');
  const[error, setError] = useState('');
  const[loading, setLoading] = useState('');

  const {signUpNewUser, signInUser} = UserAuth();
  const navigate = useNavigate();

  const handleForm = async(e) =>{
    e.preventDefault();
    if(!email.endsWith(".edu")) return setError("Must be a valid .edu email")
    setLoading(true);
    const callback = isSignup ? signUpNewUser : signInUser;
    const result = await callback(email,password);

    if (result.success) {

        if (isSignup) {
            navigate('/setup');
        } else {
            navigate('/home');
        }

    } else {
        setError(result.error);
    }
    setLoading(false);
  }

  useEffect (()=>{
    setPassword("");
  }, [isSignup]);



  return (
    <div className={classes.localbody}>
    <div className={classes.main}>
    <form className={classes.form} onSubmit={handleForm}>
      <h2>{isSignup ? 'Sign Up': 'Log in'}</h2>
      <p>{isSignup ? 'Already have an account? ' : "Dont have an account? "} 
        <Link to = {isSignup ? "/login" : "/signup"}> 
          {isSignup? 'Log in' : 'Sign up'}
          </Link>
      </p>
      <div className={classes.input}>
        <input onChange={(e)=>setEmail(e.target.value)} value ={email} type="email" name="Email" placeholder="Email"/>
        <input onChange={(e)=>setPassword(e.target.value)} value={password} type="password" placeholder = "Password"/>
        <button type="submit" disabled={loading}>{isSignup ? "Sign up" : "Log in"}</button>
        {error && <p>{error}</p>}
      </div>
    </form>
    </div>
    </div>

  )
}

export default Frontpage