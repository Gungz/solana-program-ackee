import { createCodamaConfig } from 'gill'

export default createCodamaConfig({
  clientJs: 'src/client/js/generated',
  idl: 'target/idl/crowdfunding.json',
})