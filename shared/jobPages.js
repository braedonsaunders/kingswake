// A site is a real door, pier or inn. The item left with a merchant is visible
// to the whole lake. The traveller keeps their own decision in the journal.
export const find=(site,label,text)=>({do:'find',site,label,text,log:text})
export const ask=(who,text)=>({do:'ask',who,text,log:text})
export const decide=(who,text,...options)=>({do:'choose',who,text,options})
export const at=(site,label,text,...options)=>({do:'choose',site,label,text,options})
export const go=(say,log,...then)=>({say,log,then})
export const end=(say,title,after,reward,keep,extra)=>({say,end:title,after,reward,changes:{keep},...extra})
export const tale=(id,giver,kind,title,rumour,offer,ask,...steps)=>({id,giver,kind,title,rumour,offer,ask,steps})

export const repair=(site,label,good,text)=>({do:'mend',site,label,good,text})
export const carry=(to,parcel,text)=>({do:'carry',to,parcel,text})
