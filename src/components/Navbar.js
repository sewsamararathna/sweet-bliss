import { FaUser, FaShoppingCart } from "react-icons/fa";

function Navbar() {
  return (
    <nav className="navbar">

      {/* LOGO LEFT */}
      <div className="logo">🍰 Sweet Bliss</div>

      {/* MENU CENTER */}
      <ul className="nav-links">
        <li>Home</li>
        <li>Cakes</li>
        <li>About</li>
        <li>Contact</li>
      </ul>

      {/* ICONS RIGHT */}
      <div className="nav-icons">
        <FaUser className="icon" />
        <FaShoppingCart className="icon" />
      </div>

    </nav>
  );
}

export default Navbar;