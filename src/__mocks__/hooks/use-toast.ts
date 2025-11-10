export const useToast = () => {
  return {
    toast: jest.fn(),
    dismiss: jest.fn(),
  };
};