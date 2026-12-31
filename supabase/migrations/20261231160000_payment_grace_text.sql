-- After a declined renewal the access stays open for three days, so the message no longer says that it is closed.
update public.translations set
  uk = 'Останній платіж не пройшов. Сплатіть рахунок, щоб зберегти або відновити доступ.',
  en = 'The last payment failed. Pay the invoice to keep or restore your access.',
  pl = 'Ostatnia płatność nie powiodła się. Opłać rachunek, aby zachować lub przywrócić dostęp.'
where translation_key = 'billing.payment_failed';
