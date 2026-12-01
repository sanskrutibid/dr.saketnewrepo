#!/usr/bin/env bash
# Acceptance checks for the drsaketmundhada.com SEO fix pack.
# Usage:  bash verify.sh                      (checks https://drsaketmundhada.com)
#         bash verify.sh https://staging.x.y  (checks a staging host)
# Reads the RAW server response with curl, i.e. what a crawler receives before scripts run.

BASE="${1:-https://drsaketmundhada.com}"
BASE="${BASE%/}"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
HOME_TITLE="Best Orthopedic Doctor in Nagpur | Dr. Saket Mundhada"
pass=0; fail=0

ok()  { echo "  PASS  $1"; pass=$((pass+1)); }
bad() { echo "  FAIL  $1"; [ -n "$2" ] && echo "        got: $2"; fail=$((fail+1)); }
check() { if [ "$1" = "yes" ]; then ok "$2"; else bad "$2" "$3"; fi; }

raw()     { curl -s -m 25 -A "$UA" "$1"; }
status()  { curl -s -o /dev/null -m 25 -A "$UA" -w "%{http_code}" "$1"; }
redir()   { curl -s -o /dev/null -m 25 -A "$UA" -w "%{http_code} %{redirect_url}" "$1"; }
titleof() { tr '\n' ' ' | sed -n 's/.*<title>\([^<]*\)<\/title>.*/\1/p'; }
has()     { printf '%s' "$HOME_HTML" | grep -q -- "$1" && echo yes || echo no; }
hasnt()   { printf '%s' "$HOME_HTML" | grep -q -- "$1" && echo no || echo yes; }

HOME_HTML="$(raw "$BASE/")"
SITEMAP="$(raw "$BASE/sitemap.xml")"

echo "Checking $BASE"
echo
echo "STAGE 1 (sitemap, redirects, head)"

urls="$(printf '%s' "$SITEMAP" | grep -o '<loc>[^<]*</loc>' | sed 's/<[^>]*>//g')"
total=0; wrong=0
for u in $urls; do
  total=$((total+1))
  p="${u#https://drsaketmundhada.com}"; [ -z "$p" ] && p="/"
  if [ "$p" != "/" ]; then
    t="$(raw "$BASE$p" | titleof)"
    [ "$t" = "$HOME_TITLE" ] || [ -z "$t" ] && wrong=$((wrong+1))
  fi
done
[ "$total" -gt 0 ] && [ "$wrong" -eq 0 ] && ok "every sitemap URL is a real page ($total URLs)" || bad "every sitemap URL is a real page" "$wrong of $total are served the homepage's HTML or no title"

printf '%s' "$SITEMAP" | grep -q 'acl-pcl-tear-treatment-in-nagpur' && ok "sitemap lists the real treatment addresses" || bad "sitemap lists the real treatment addresses"
printf '%s' "$SITEMAP" | grep -q 'knee-replacement-specialist-near' && bad "sitemap has no \"specialist near\" pages" || ok "sitemap has no \"specialist near\" pages"

r="$(redir "$BASE/acl-pcl-tear-in-nagpur")"
[ "$r" = "301 $BASE/acl-pcl-tear-treatment-in-nagpur" ] && ok "old treatment addresses 301 to the new ones" || bad "old treatment addresses 301 to the new ones" "$r"

r="$(redir "$BASE/blog/knee-replacement-a-complete-guide-to-treatment-surgery-and-recovery")"
[ "$r" = "301 $BASE/knee-replacement-guide" ] && ok "long blog addresses 301 to the short ones" || bad "long blog addresses 301 to the short ones" "$r"

r="$(redir "$BASE/knee-replacement-specialist-nagpur")"
[ "$r" = "301 $BASE/knee-replacement-in-nagpur" ] && ok "duplicate knee page 301s to the treatment page" || bad "duplicate knee page 301s to the treatment page" "$r"

r="$(redir "$BASE/index.html")"
[ "$r" = "301 $BASE/" ] && ok "/index.html 301s to /" || bad "/index.html 301s to /" "$r"

check "$(hasnt 'YOUR_ZOHO_WIDGET_CODE')"   "placeholder chat widget code is gone"
check "$(has 'application/ld+json')"       "homepage HTML contains schema"
check "$(hasnt 'name="keywords"')"         "meta keywords tag removed"

d="$(printf '%s' "$HOME_HTML" | tr '\n' ' ' | sed -n 's/.*name="description" content="\([^"]*\)".*/\1/p')"
[ "${#d}" -gt 0 ] && [ "${#d}" -le 160 ] && ok "meta description in the HTML is 160 characters or fewer" || bad "meta description in the HTML is 160 characters or fewer" "${#d} characters"

n="$(printf '%s' "$HOME_HTML" | grep -o 'rel="stylesheet"' | wc -l | tr -d ' ')"
[ "$n" -le 5 ] && ok "5 or fewer stylesheet links" || bad "5 or fewer stylesheet links" "$n"

l="$(raw "$BASE/llms.txt")"
printf '%s' "$l" | grep -q '17:00\|5:00 PM\|5 pm' && ok "llms.txt gives the clinic's evening hours" || bad "llms.txt gives the clinic's evening hours"

echo
echo "STAGE 2 (every address answers as itself)"

for p in knee-replacement-guide prp-regenerative-treatment-guide shoulder-replacement-guide meniscus-tear-guide hip-replacement-surgery-guide fracture-treatment-guide foot-and-ankle-pain-guide terms privacy; do
  h="$(raw "$BASE/$p")"; t="$(printf '%s' "$h" | titleof)"
  if [ -n "$t" ] && [ "$t" != "$HOME_TITLE" ] && printf '%s' "$h" | grep -q "rel=\"canonical\" href=\"$BASE/$p\""; then
    ok "/$p has its own title and canonical"
  else
    bad "/$p has its own title and canonical" "title: ${t:-none}"
  fi
done

s="$(status "$BASE/this-page-does-not-exist-xyz")"
[ "$s" = "404" ] && ok "unknown address returns 404" || bad "unknown address returns 404" "$s"

echo
echo "STAGE 3 (content in the HTML)"

# Words inside <p> elements of the HTML as served (0 while the body is added by scripts).
pwords() { tr '\n' ' ' | grep -o '<p[ >][^<]*' | sed 's/<p[^>]*>//' | wc -w | tr -d ' '; }

BODY=no; printf '%s' "$HOME_HTML" | grep -qi '<h1' && BODY=yes
check "$BODY" "homepage HTML contains its <h1>"

w="$(printf '%s' "$HOME_HTML" | pwords)"
[ "$w" -ge 200 ] && ok "homepage HTML has paragraph text ($w words)" || bad "homepage HTML has paragraph text (need 200+ words)" "$w words"

# The next five look inside the page body, so they can only pass once the body is in the HTML.
later="cannot be checked until the page body is in the HTML"
if [ "$BODY" = "yes" ]; then
  check "$(has 'href="tel:+918518881929"')"  "phone number is a tap-to-call link"
  check "$(hasnt 'maps/undefined')"          "\"Open in Maps\" link works"
  printf '%s' "$HOME_HTML" | grep -q 'href="https://www.youtube.com/"\|href="https://linkedin.com/"' && bad "social icons link to real profiles" || ok "social icons link to real profiles"
  check "$(has 'youtube.com/@drsaket.mundhada')" "YouTube icon links to the doctor's channel"
  printf '%s' "$HOME_HTML" | grep -q '>[[:space:]]*0+[[:space:]]*<' && bad "counters do not read 0+ in the HTML" || ok "counters do not read 0+ in the HTML"
  n="$(printf '%s' "$HOME_HTML" | grep -o -i 'alt="[^"]*best [^"]*"' | wc -l | tr -d ' ')"
  [ "$n" -eq 0 ] && ok "no \"best…\" keyword alt text" || bad "no \"best…\" keyword alt text" "$n images"
else
  for c in "phone number is a tap-to-call link" "\"Open in Maps\" link works" "social icons link to real profiles" "YouTube icon links to the doctor's channel" "counters do not read 0+ in the HTML" "no \"best…\" keyword alt text"; do bad "$c" "$later"; done
fi

k="$(raw "$BASE/shoulder-replacement-in-nagpur" | pwords)"
[ "$k" -ge 250 ] && ok "shoulder replacement page has 250+ words of paragraph text in the HTML" || bad "shoulder replacement page has 250+ words of paragraph text in the HTML" "$k words"

echo
echo "REGRESSION GUARDS"
t="$(printf '%s' "$HOME_HTML" | titleof)"
[ "$t" = "$HOME_TITLE" ] && ok "homepage title unchanged" || bad "homepage title unchanged" "$t"
printf '%s' "$HOME_HTML" | grep -q "rel=\"canonical\" href=\"$BASE/\"" && ok "homepage canonical present" || bad "homepage canonical present"
kt="$(raw "$BASE/knee-replacement-in-nagpur" | titleof)"
case "$kt" in "Knee Replacement in Nagpur"*) ok "treatment page keeps its own title";; *) bad "treatment page keeps its own title" "$kt";; esac
if [ "$BASE" = "https://drsaketmundhada.com" ]; then
  r="$(redir "https://www.drsaketmundhada.com/about")"
  [ "$r" = "301 https://drsaketmundhada.com/about" ] && ok "www still redirects to non-www" || bad "www still redirects to non-www" "$r"
fi

echo
echo "Result: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
