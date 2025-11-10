// Mock test environment setup
export const testEnv = {
  // Supabase test configuration
  supabase: {
    url: 'https://test.supabase.co',
    anonKey: 'test-anon-key',
  },

  // Test user credentials
  testUser: {
    email: 'test@example.com',
    password: 'testpassword123',
  },

  // Admin test credentials
  testAdmin: {
    email: 'admin@example.com',
    password: 'adminpassword123',
  },

  // Test feedback data
  testFeedback: {
    positive: 'This is a great product! I love using it every day.',
    negative: 'This product is terrible. It does not work as advertised.',
    neutral: 'The product is okay. It works as expected.',
  },
};