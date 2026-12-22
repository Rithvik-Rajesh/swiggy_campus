const CDN = 'https://media-assets.swiggy.com/swiggy/image/upload/';

/** Dish photos hosted by Swiggy. Entries set to undefined show the placeholder. */
const paths = {
  dumBiryani: 'FOOD_CATALOG/IMAGES/CMS/2026/2/17/776751b6-af9a-49a2-8b51-0b732ba90e9f_5aa0261b-d19e-4c38-9749-c8c1940ec9ad.png_compressed',
  paneerBiryani: 'FOOD_CATALOG/IMAGES/CMS/2026/2/16/91d5dbc2-ee41-4557-8d4a-581fdb96de5a_dd1eb2b7-5c18-44eb-9c93-9d311c6e6e5f.png_compressed',
  raita: 'FOOD_CATALOG/IMAGES/CMS/2025/4/23/3a4d4cba-263e-4c05-8fc9-af7e28e13851_52c2fcfa-f9e1-4056-a378-9c8152c5b01f.jpeg',
  gulabJamun: 'FOOD_CATALOG/IMAGES/CMS/2026/10/16/d1686922-62f6-48ad-9492-be5ef845edf8_57f5f76f-dcee-4a08-92c8-b219dc0114f8.jpg_compressed',
  masalaDosa: 'FOOD_CATALOG/IMAGES/CMS/2026/2/12/3abbec69-e378-42b8-8bf5-5ec983d11133_74d7646e-b5cf-440c-aa21-cdee730b977f.jpg',
  idliVada: 'FOOD_CATALOG/IMAGES/CMS/2026/2/12/cb65a896-8ff4-4ecf-a1bf-f557cfd9ab67_8ff58d08-fb19-47cb-adcb-ad7e85960d7e.jpg',
  filterCoffee: 'FOOD_CATALOG/IMAGES/CMS/2026/6/6/4c983b54-831c-4034-a076-f1a7a2f26a60_03b32f0f-d59e-4a06-85e7-a3171bcfb98b.png_compressed',
  podiDosa: 'FOOD_CATALOG/IMAGES/CMS/2026/2/12/c9682efe-81e2-415c-a2e2-e73ff4ce0b2d_68fe1a66-999d-460f-a03d-653407f84145.jpg',
  chocoLava: 'ccemgz9q1tcd5peyhulf',
  tiramisu: 'FOOD_CATALOG/IMAGES/CMS/2026/5/15/36aa0d0b-7056-4bba-a298-6a37e13b9ea3_782681ad-767f-4b1e-a363-45cdd0dfdab6.jpg_compressed',
  jamCookies: 'FOOD_CATALOG/IMAGES/CMS/2025/2/6/3a17044c-7999-4758-bdfe-de320d001360_d752009a-bf7a-4fd5-a5de-1af57de2bb24.jpg',
  coldCoffee: 'FOOD_CATALOG/IMAGES/CMS/2026/1/30/4dde9abf-2ac6-481c-9971-c03994dc1dff_285a4bd8-79d0-4e93-b601-d1a3e2d834b2.JPG',
  coldCoffeeBottle: 'FOOD_CATALOG/IMAGES/CMS/2026/7/13/fbc4f964-9dda-408c-9bb4-fbeeb4efddd2_41f46f1f-4e7c-43e3-a222-30ae8d9fb110.png',
  alooTikki: 'FOOD_CATALOG/IMAGES/CMS/2026/5/8/9a6800b1-6d45-43a7-8385-4cff51468033_7c6aaa43-0694-45d5-b606-593e73bfcbd7.jpg',
  zinger: 'FOOD_CATALOG/IMAGES/CMS/2026/6/8/4d00e8e8-76ca-4f7a-b02a-7264fbf28fbd_7eb6c478-f3a7-4f7a-be7a-e98058a63c62.jpg',
  fries: 'FOOD_CATALOG/IMAGES/CMS/2025/5/29/e38a3bee-ede8-4fcf-bb92-9d80b6b2bd46_0566a061-cb80-498c-9d4e-f6d77ab81cc3.jpg',
  coke: 'FOOD_CATALOG/IMAGES/CMS/2025/4/23/74fe8967-82b8-4185-8f79-94fb8bc3ec31_2505aede-4b8f-4dca-9879-e9c7d968e6d6.jpeg',
  margherita: 'FOOD_CATALOG/IMAGES/CMS/2026/10/27/f83c4f34-7131-47c3-93bc-ce450710fec8_79b03d15-323e-4830-aabf-430713303908.jpeg',
  farmhouse: 'FOOD_CATALOG/IMAGES/CMS/2026/10/27/8ec06db9-53d6-4094-abf3-247d9d4fb8e7_8cdff7b7-5e1f-45cb-856b-92c90c73279b.jpeg',
  garlicBread: 'FOOD_CATALOG/IMAGES/CMS/2025/11/20/0d4470b7-74fc-4439-8382-e07da7efacb7_6cd24f6a-82d4-43ac-9c97-4778edceb006.jpeg',
  pepsi: 'v73dbzh71l7haeywdrxl',
  butterChicken: 'FOOD_CATALOG/IMAGES/CMS/2025/11/11/44eddab5-ba5a-46f6-8cb6-82ae9e8faa63_cd63c4af-756e-464d-a21e-75d8502c7a05.jpg',
  dalMakhani: 'FOOD_CATALOG/IMAGES/CMS/2024/6/28/2498c759-8791-4edf-b759-00d661dd6493_d7749a30-6005-4287-9b91-62ea5349d77f.jpg',
  paneerRoll: 'FOOD_CATALOG/IMAGES/CMS/2025/9/13/c0276674-f73e-4e31-979c-96f494c37e14_c93a5137-dd09-43fe-af10-98dff5a14802.png_compressed',
  jeeraRice: 'FOOD_CATALOG/IMAGES/CMS/2026/5/31/3eb21f03-7f70-4209-a6c5-2d59a7e3fcb5_97641fe9-e8a2-452a-ae24-8d9778c9d5ba.jpg',
  eggRoll: 'FOOD_CATALOG/IMAGES/CMS/2025/9/13/ca0acc3c-d98f-4f83-955d-52ce25a800e2_7a56477e-bcbd-43e5-bcad-014a027dd09b.png_compressed',
  chickenRoll: 'FOOD_CATALOG/IMAGES/CMS/2025/9/13/3f3a9df2-1768-48bd-b08e-47e32b31d608_d796653f-0c39-4e65-bdb8-cbe357fc0c8a.png_compressed',
  andhraMeals: 'FOOD_CATALOG/IMAGES/CMS/2026/1/22/66259e7d-5143-4482-b586-73e83e80a01f_8d60656c-3c34-49d6-94b2-875aeb4cec39.jpg',
  fryBiryani: 'FOOD_CATALOG/IMAGES/CMS/2025/11/13/3301e24d-ac5b-4248-aed1-a508e99c2c6f_f2123d91-1b7b-45b9-85d2-4101f1646b2c.jpg_compressed',
  kebab: 'FOOD_CATALOG/IMAGES/CMS/2026/2/16/0ea87d68-756d-40b2-9c54-5a07d176034b_9edfc8c3-897b-4a03-8be0-4fa1363c17ec.png_compressed',
  vegSeekh: 'FOOD_CATALOG/IMAGES/CMS/2025/4/23/62315592-8dea-45e0-8d21-1a006f0c0bdc_6367a1e2-fffb-4c75-abda-611879cdfeb7.jpeg',
  mysorePak: 'FOOD_CATALOG/IMAGES/CMS/2026/9/25/628c993f-90bd-480c-b22e-0e5fcc29a828_c04d9d37-1e4d-494d-bdbd-c9162db4bca8.png_compressed',
  cashewPakoda: 'FOOD_CATALOG/IMAGES/CMS/2024/6/13/9c4f0285-2916-4364-873c-8f344384685e_71441c41-288a-410a-8be5-47c55a2e53b4.jpg',
  rasgulla: 'FOOD_CATALOG/IMAGES/CMS/2026/6/28/047ddef4-fb6e-42af-8e6c-2efcafdb048e_728ea7d3-2b2e-48d2-9b08-59195f1c6cb4.png_compressed',
  cookies: 'FOOD_CATALOG/IMAGES/CMS/2025/2/6/0d6f02bd-5338-4b8e-9ffa-c9a6e78245ec_84ef14c3-8e9f-4781-b9bc-a0b28a9b7162.jpg',
  noodles: 'FOOD_CATALOG/IMAGES/CMS/2024/6/28/8f18062e-fd85-4b84-91e7-aad8805fad0e_d5146df7-8be8-43fe-8a70-c9ea9c282b1f.jpg',
  juice: 'FOOD_CATALOG/IMAGES/CMS/2024/11/27/3f519e0e-acc7-45f7-b79a-42402151feb7_6c854d98-03bf-44dd-a653-f6e2c1e266b9.jpeg',
} satisfies Record<string, string | undefined>;

export type PhotoKey = keyof typeof paths;
export const PHOTOS = Object.fromEntries(
  Object.entries(paths).map(([key, path]) => [key, path && CDN + path]),
) as Record<PhotoKey, string | undefined>;
