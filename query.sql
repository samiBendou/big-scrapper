select name, leads.company, subtitle, linkedin, email 
  from leads join company on leads.company = company.company 
  where email <> '' and total < 100 
  order by random() limit 1;

