import { Navigate, useParams } from "react-router-dom";
function o() {
  let { slug: r } = useParams(),
    o = `/galleries/${r}`;
  return <Navigate to={o} replace />;
}
export default o;
