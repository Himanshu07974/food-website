import axios from 'axios'
import { useNavigate } from 'react-router-dom';
export default function PartnerLogin() {
  const navigate = useNavigate();
  const handleSubmit = async(e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.email.value;
    const password = form.password.value;

    try {
      const res = await axios.post('http://localhost:3000/api/auth/food-partner/login',{
        email,
        password
      },
    { withCredentials: true }
  )
  console.log("Food Partner Login Successfully" + res.data);
  navigate("/create-food");
      alert("Food-Partner Login successfully!");
    } catch (error) {
      console.error(
        "❌ Login error:",
        error.response?.data || error.message
      );
      alert("Error Login partner");
    }
  }
  return (
    <div className="card-wrap">
      <div className="card" role="region" aria-label="Partner login">
        <h2 className="h-title">Partner sign in</h2>
        <div className="h-sub">
          Access your partner dashboard to manage orders and menu items.
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" placeholder="owner@cafe.com" name='email'/>
          </div>

          <div className="field">
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              placeholder="Your password"
              name='password'
            />
          </div>

          <div className="actions">
            <button className="btn btn-primary" type="submit">
              Sign in
            </button>
            <button className="btn btn-ghost" type="button">
              Register
            </button>
          </div>

          <div className="card-foot">
            Having trouble logging in?{" "}
            <a className="link" href="#">
              Get support
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
