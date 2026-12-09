export default function ServiceArt({tone, className = ''}: {tone: 'forest' | 'sage' | 'peach'; className?: string}) {
  return <svg viewBox="0 0 400 300" className={'support-art ' + className} fill="none" aria-hidden="true" focusable="false">
    {tone === 'forest' ? <>
      <circle cx="200" cy="150" r="109" stroke="currentColor" opacity=".24" strokeDasharray="2 7"/>
      <ellipse cx="200" cy="150" rx="137" ry="73" transform="rotate(-32 200 150)" stroke="currentColor" strokeWidth="1.5"/>
      <ellipse cx="200" cy="150" rx="137" ry="73" transform="rotate(32 200 150)" stroke="currentColor" strokeWidth="1.5"/>
      <circle cx="200" cy="150" r="60" fill="currentColor" opacity=".1"/><circle cx="200" cy="150" r="25" fill="#dcb5a3"/>
      <circle cx="94" cy="218" r="8" fill="#dcb5a3"/><circle cx="306" cy="84" r="10" fill="#a9b49a"/>
    </> : tone === 'sage' ? <>
      <path d="M35 150C90 150 98 49 159 49C221 49 179 247 241 247C301 247 310 150 365 150" stroke="currentColor" strokeWidth="2"/>
      <path d="M35 150C90 150 98 247 159 247C221 247 179 49 241 49C301 49 310 150 365 150" stroke="currentColor" strokeWidth="2"/>
      <path d="M35 150H365" stroke="currentColor" opacity=".3" strokeDasharray="4 8"/>
      {[65,140,215,290,365].map((x,i)=><circle key={x} cx={x} cy={150} r={i===2?18:6} fill={i===2?'#dcb5a3':'currentColor'}/>)}
      <circle cx="159" cy="49" r="9" fill="#193b2b"/><circle cx="241" cy="247" r="9" fill="#193b2b"/>
    </> : <>
      <path d="M76 256V139C76 69 132 25 200 25S324 69 324 139V256" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M111 256V142C111 90 151 56 200 56S289 90 289 142V256" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M146 256V147C146 117 170 91 200 91S254 117 254 147V256" fill="#faf8f4" fillOpacity=".45" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M76 256H324" stroke="currentColor" opacity=".45"/><circle cx="200" cy="178" r="31" fill="#858f72"/>
      <path d="M200 209V256" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 6"/>
    </>}
  </svg>;
}
