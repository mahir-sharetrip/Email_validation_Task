import fs from "node:fs" // Read the allowed domains from the list file.

const allowlist = fs.readFileSync("./allowList.txt", "utf8")
  .split(/\r?\n/) // Split the file into entries.
  .map((entry) => entry.trim().toLowerCase()) // Ignore spaces and letter case.
  .filter(Boolean) // Ignore blank lines.


console.log(allowlist)



const getDomain = (email) => { // Return the domain, or null for a malformed address.
  if (typeof email !== "string") return null // Reject missing or non-text email values.
  const address = email.trim() // Ignore spaces around the whole address.
  if (address.length > 254) return null // Enforce the maximum length for a standard email address.
  const at = address.lastIndexOf("@") // The final @ separates the local part and domain.
    if(at === -1)
  {   let special_domain;
     const match = allowlist.some((rule)=>{
     if(rule.startsWith("*."))
      {
        if(email.endsWith(`.${rule.slice(2)}`))
        { special_domain=`.${rule.slice(2)}`;
          return true;
        }
      }

     })
     if(match===true) return special_domain;
     return null;
  }
  if ( (at!=-1 && at < 1) || at === address.length - 1)  return null ;// Require text on both sides of the separator.
  const local = address.slice(0, at) // Get the part before @.
  const domain = address.slice(at + 1).toLowerCase() // Get and normalize the part after @.
  const localRegex = /^(?:[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[^"\\\r\n]|\\[\x20-\x7E])*")$/ // Quoted local parts may contain @.
// Reject malformed domain labels and trailing dots.
   let match=allowlist.some((rule)=>{ return rule === domain; })
   if(match===true) return domain;
   return null;
}


export const isEmailAllowed = (email) => { // Check address syntax and its domain rule.
  const domain = getDomain(email) // Extract and validate the email domain.
  if (!domain) return false // Fail closed if invalid or no rules are configured.
  return allowlist.some((rule) => // Accept if any configured rule matches.
    rule.startsWith("*.") // A * rule allows subdomains only.
      ? domain.endsWith(`.${rule.slice(2)}`) // Require the dot boundary; e.g. x.edu.bd.
      : domain === rule // An ordinary entry must match exactly.
  )
}


export const emailDomainGuard =(req,res,next) => {
    try{
       if(allowlist.length === 0) return res.status(503).json({ error: "Sign-up is temporarily unavailable." })
       if (!getDomain(req.body?.email)) return res.status(400).json({ error: "Enter a valid email address." })
       if (!isEmailAllowed(req.body.email)) return res.status(400).json({ error: "Use an email address from an accepted provider." })
       return next();

    }
    catch(error) {
        return res.status(500).json({ error: "An internal error occurred." });
    }

}
