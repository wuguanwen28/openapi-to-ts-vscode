export const testData = [
  {
    name: 'pet',
    description: 'Everything about your Pets',
    routes: [
      {
        url: '/pet/{petId}/uploadImage',
        method: 'post',
        summary: 'uploads an image'
      },
      { url: '/pet', method: 'post', summary: 'Add a new pet to the store' },
      { url: '/pet', method: 'put', summary: 'Update an existing pet' },
      {
        url: '/pet/findByStatus',
        method: 'get',
        summary: 'Finds Pets by status'
      },
      { url: '/pet/findByTags', method: 'get', summary: 'Finds Pets by tags' },
      { url: '/pet/{petId}', method: 'get', summary: 'Find pet by ID' },
      {
        url: '/pet/{petId}',
        method: 'post',
        summary: 'Updates a pet in the store with form data'
      },
      { url: '/pet/{petId}', method: 'delete', summary: 'Deletes a pet' }
    ]
  },
  {
    name: 'store',
    description: 'Access to Petstore orders',
    routes: [
      {
        url: '/store/inventory',
        method: 'get',
        summary: 'Returns pet inventories by status'
      },
      {
        url: '/store/order',
        method: 'post',
        summary: 'Place an order for a pet'
      },
      {
        url: '/store/order/{orderId}',
        method: 'get',
        summary: 'Find purchase order by ID'
      },
      {
        url: '/store/order/{orderId}',
        method: 'delete',
        summary: 'Delete purchase order by ID'
      }
    ]
  },
  {
    name: 'user',
    description: 'Operations about user',
    routes: [
      {
        url: '/user/createWithList',
        method: 'post',
        summary: 'Creates list of users with given input array'
      },
      {
        url: '/user/{username}',
        method: 'get',
        summary: 'Get user by user name'
      },
      { url: '/user/{username}', method: 'put', summary: 'Updated user' },
      { url: '/user/{username}', method: 'delete', summary: 'Delete user' },
      {
        url: '/user/login',
        method: 'get',
        summary: 'Logs user into the system'
      },
      {
        url: '/user/logout',
        method: 'get',
        summary: 'Logs out current logged in user session'
      },
      {
        url: '/user/createWithArray',
        method: 'post',
        summary: 'Creates list of users with given input array'
      },
      { url: '/user', method: 'post', summary: 'Create user' }
    ]
  }
]
