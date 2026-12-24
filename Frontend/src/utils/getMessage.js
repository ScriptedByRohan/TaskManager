export default function getMessage(err){
    const{status , data} = err.response || {};
    if(status === 429) return "Too many attempts. Please try again later.";
    return data ?. message || data?.errrors?.[0]?.message || "Something went wrong";
}