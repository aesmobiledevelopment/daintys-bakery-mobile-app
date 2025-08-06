export const initialState = {

};

export const actionTypes = {
  USER_MOBILE: 'USER_MOBILE',
  LOGOUT: 'LOGOUT'
};


export function reducer(state = initialState, action) {
  switch (action.type) {
    case actionTypes.USER_MOBILE:
      return { ...state, number: action.payload };
    case actionTypes.LOGOUT:
      return initialState;
    default:
      return state;
  }
}

