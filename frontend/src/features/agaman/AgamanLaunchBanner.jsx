import { Link } from "react-router-dom";
export default function AgamanLaunchBanner() {
  return <Link to="/agaman" style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"0.65rem",flexWrap:"wrap",textAlign:"center",padding:"12px 18px",fontSize:"13px",fontWeight:650,background:"linear-gradient(100deg,#291c3c,#151321)",color:"#f8f1e7",borderBottom:"1px solid #edce8e30"}}>
    <span style={{color:"#edce8e"}}>NEW FROM ZAVION</span>
    <span>Introducing Agaman AI Receptionist.</span>
    <span style={{color:"#edce8e",whiteSpace:"nowrap"}}>Discover Agaman ↗</span>
  </Link>;
}
